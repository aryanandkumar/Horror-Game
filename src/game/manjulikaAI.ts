import * as THREE from 'three';
import { WaypointNode } from './haveliMap';

export type ManjulikaAIState =
  | 'idle'
  | 'patrol'
  | 'detection'
  | 'investigate'
  | 'chase'
  | 'search'
  | 'return';

export interface AIUpdateContext {
  dt: number;
  elapsed: number;
  difficulty: 'normal' | 'nightmare';
  playerPos: THREE.Vector3;
  playerFeetY: number;
  playerSpeed: number;
  isSprinting: boolean;
  isHiding: boolean;
  playerHiddenSafe: boolean;
  graceTimer: number;
  waypoints: WaypointNode[];
  isWaypointLocked: (wp: WaypointNode) => boolean;
  checkLineOfSight: () => boolean;
  moveWithCollision: (pos: THREE.Vector3, dx: number, dz: number, radius: number) => boolean;
  getWalkableElevation: (x: number, z: number, currentY: number) => number;
}

export interface AIUpdateResult {
  state: ManjulikaAIState;
  prevState: ManjulikaAIState;
  isChasing: boolean;
  isMoving: boolean;
  moveSpeedNorm: number;
  justEnteredChase: boolean;
  shouldTriggerHideLine: boolean;
  shouldTriggerPatrolLine: boolean;
  distToPlayer: number;
  horizDist: number;
  vertDist: number;
  proximity: number;
  dangerLevel: number;
  caughtPlayer: boolean;
}

const MANJULIKA_RADIUS = 0.36;
const LOS_INTERVAL = 0.14;
const PATH_RECALC_INTERVAL = 0.55;
const STUCK_CHECK_INTERVAL = 0.5;
const STUCK_RECOVERY_DURATION = 0.65;

export class ManjulikaAIController {
  public state: ManjulikaAIState = 'patrol';
  public position = new THREE.Vector3(-12, 0, -12);
  public yaw = 0;

  private currentWaypointId = 8;
  private targetWaypointId = 6;
  private lastKnownPos = new THREE.Vector3();
  private returnWaypointId = 8;

  private losTimer = 0;
  private cachedCanSee = false;

  private stateTimer = 0;
  private detectionTimer = 0;
  private chaseLoseTimer = 0;
  private searchTimer = 0;
  private idleTimer = 0;

  private pathCache: number[] = [];
  private pathGoalId = -1;
  private pathStartId = -1;
  private pathRecalcTimer = 0;

  private waypointMap = new Map<number, WaypointNode>();
  private lastWaypointsRef: WaypointNode[] | null = null;

  private lastStuckCheckPos = new THREE.Vector3();
  private stuckCheckTimer = 0;
  private stuckCount = 0;
  private recoverTimer = 0;
  private recoverDirX = 0;
  private recoverDirZ = 0;

  private hideLineCooldown = 3.5;
  private patrolLineCooldown = 9.0;

  private readonly _targetPos = new THREE.Vector3();

  private ensureWaypointMap(waypoints: WaypointNode[]): void {
    if (this.lastWaypointsRef === waypoints && this.waypointMap.size === waypoints.length) {
      return;
    }
    this.waypointMap.clear();
    for (const wp of waypoints) {
      this.waypointMap.set(wp.id, wp);
    }
    this.lastWaypointsRef = waypoints;
  }

  private getWp(waypoints: WaypointNode[], id: number): WaypointNode | undefined {
    this.ensureWaypointMap(waypoints);
    return this.waypointMap.get(id);
  }

  public reset(waypoints: WaypointNode[], startWpId = 8, nextWpId = 6): void {
    this.ensureWaypointMap(waypoints);
    const safeStart = this.getWp(waypoints, startWpId) ?? waypoints[0];
    const safeNext = this.getWp(waypoints, nextWpId) ?? safeStart;

    this.state = 'patrol';
    this.currentWaypointId = safeStart.id;
    this.targetWaypointId = safeNext.id;
    this.returnWaypointId = safeStart.id;
    this.position.copy(safeStart.pos);
    this.yaw = 0;

    this.lastKnownPos.copy(safeStart.pos);
    this.losTimer = 0;
    this.cachedCanSee = false;
    this.stateTimer = 0;
    this.detectionTimer = 0;
    this.chaseLoseTimer = 0;
    this.searchTimer = 0;
    this.idleTimer = 0;

    this.pathCache = [];
    this.pathGoalId = -1;
    this.pathStartId = -1;
    this.pathRecalcTimer = 0;

    this.lastStuckCheckPos.copy(this.position);
    this.stuckCheckTimer = 0;
    this.stuckCount = 0;
    this.recoverTimer = 0;

    this.hideLineCooldown = 3.5;
    this.patrolLineCooldown = 8.0 + Math.random() * 5.0;
  }

  public notifySoundEvent(pos: THREE.Vector3): void {
    if (this.state === 'chase') return;
    this.lastKnownPos.copy(pos);
    this.state = 'investigate';
    this.stateTimer = 0;
    this.pathRecalcTimer = 0;
  }

  public isChasing(): boolean {
    return this.state === 'chase';
  }

  public update(ctx: AIUpdateContext): AIUpdateResult {
    const {
      dt,
      elapsed,
      difficulty,
      playerPos,
      playerFeetY,
      isSprinting,
      isHiding,
      playerHiddenSafe,
      graceTimer,
      waypoints,
      isWaypointLocked,
      checkLineOfSight,
      moveWithCollision,
      getWalkableElevation,
    } = ctx;

    const prevState = this.state;
    this.stateTimer += dt;

    const horizDist = Math.hypot(
      this.position.x - playerPos.x,
      this.position.z - playerPos.z
    );
    const vertDist = Math.abs(this.position.y - playerFeetY);
    const distToPlayer = Math.hypot(horizDist, vertDist);
    const proximity = THREE.MathUtils.clamp(1 - distToPlayer / 20, 0, 1);

    // Throttled line-of-sight check (saves massive CPU vs raycasting every physics substep)
    this.losTimer -= dt;
    if (this.losTimer <= 0) {
      this.losTimer = LOS_INTERVAL;
      this.cachedCanSee =
        !playerHiddenSafe && graceTimer <= 0 ? checkLineOfSight() : false;
    } else if (playerHiddenSafe || graceTimer > 0) {
      this.cachedCanSee = false;
    }
    const canSee = this.cachedCanSee;

    // Hearing detection for sprinting footsteps
    const hearsSprint =
      isSprinting &&
      distToPlayer < 11.5 &&
      !playerHiddenSafe &&
      graceTimer <= 0;

    // ---------------- STATE MACHINE TRANSITIONS ----------------
    switch (this.state) {
      case 'idle': {
        this.idleTimer -= dt;
        if (canSee) {
          this.enterDetection(playerPos, playerFeetY);
        } else if (hearsSprint) {
          this.enterInvestigate(playerPos, playerFeetY);
        } else if (this.idleTimer <= 0) {
          this.pickNextPatrolWaypoint(waypoints, isWaypointLocked);
          this.state = 'patrol';
          this.stateTimer = 0;
        }
        break;
      }

      case 'patrol': {
        if (canSee) {
          this.enterDetection(playerPos, playerFeetY);
        } else if (hearsSprint) {
          this.enterInvestigate(playerPos, playerFeetY);
        }
        break;
      }

      case 'detection': {
        this.detectionTimer -= dt;
        if (canSee) {
          this.lastKnownPos.set(playerPos.x, playerFeetY, playerPos.z);
          if (this.detectionTimer <= 0) {
            this.state = 'chase';
            this.stateTimer = 0;
            this.chaseLoseTimer = 4.2;
          }
        } else if (playerHiddenSafe) {
          this.enterSearch();
        } else if (this.detectionTimer <= 0) {
          this.state = 'investigate';
          this.stateTimer = 0;
        }
        break;
      }

      case 'investigate': {
        if (canSee) {
          this.enterChase(playerPos, playerFeetY);
        } else if (this.position.distanceTo(this.lastKnownPos) < 1.85 || this.stateTimer > 11.0) {
          this.enterSearch();
        }
        break;
      }

      case 'chase': {
        if (canSee) {
          this.chaseLoseTimer = 4.2;
          this.lastKnownPos.set(playerPos.x, playerFeetY, playerPos.z);
        } else {
          this.chaseLoseTimer -= dt;
          if (playerHiddenSafe || this.chaseLoseTimer <= 0) {
            this.enterSearch();
          }
        }
        break;
      }

      case 'search': {
        this.searchTimer -= dt;
        if (canSee) {
          this.enterChase(playerPos, playerFeetY);
        } else if (hearsSprint) {
          this.enterInvestigate(playerPos, playerFeetY);
        } else if (this.searchTimer <= 0) {
          this.enterReturn(waypoints, isWaypointLocked);
        }
        break;
      }

      case 'return': {
        if (canSee) {
          this.enterDetection(playerPos, playerFeetY);
        } else if (hearsSprint) {
          this.enterInvestigate(playerPos, playerFeetY);
        }
        break;
      }
    }

    // ---------------- MOVEMENT & NAVIGATION ----------------
    const patrolSpeed = difficulty === 'nightmare' ? 2.65 : 2.15;
    const chaseSpeed = difficulty === 'nightmare' ? 4.25 : 3.65;

    let moveSpeed = 0;
    let hasMoveTarget = false;
    this._targetPos.copy(this.position);

    if (this.state === 'idle' || this.state === 'search') {
      // Smooth eerie head/body scan while idle or searching
      const scanAngle =
        this.state === 'search'
          ? Math.sin(elapsed * 2.1) * 0.95
          : Math.sin(elapsed * 0.9) * 0.35;
      this.yaw += scanAngle * dt * 1.4;
    } else if (this.state === 'detection') {
      // Turn intently toward the spotted player before lunging into chase
      const dx = this.lastKnownPos.x - this.position.x;
      const dz = this.lastKnownPos.z - this.position.z;
      if (Math.hypot(dx, dz) > 0.05) {
        this.turnToward(Math.atan2(dx, dz), dt, 10);
      }
    } else if (this.state === 'chase') {
      moveSpeed = chaseSpeed;
      hasMoveTarget = true;
      if (canSee) {
        this._targetPos.set(playerPos.x, playerFeetY, playerPos.z);
      } else {
        const nextId = this.getCachedNextWaypoint(waypoints, this.lastKnownPos, dt, isWaypointLocked);
        const wp = this.getWp(waypoints, nextId);
        if (wp) this._targetPos.copy(wp.pos);
      }
    } else if (this.state === 'investigate') {
      moveSpeed = patrolSpeed * 1.25;
      hasMoveTarget = true;
      const nextId = this.getCachedNextWaypoint(waypoints, this.lastKnownPos, dt, isWaypointLocked);
      const wp = this.getWp(waypoints, nextId);
      if (wp) this._targetPos.copy(wp.pos);
    } else if (this.state === 'return') {
      moveSpeed = patrolSpeed * 1.05;
      hasMoveTarget = true;
      const retWp = this.getWp(waypoints, this.returnWaypointId) ?? waypoints[0];
      if (this.position.distanceTo(retWp.pos) < 1.0) {
        this.currentWaypointId = retWp.id;
        this.pickNextPatrolWaypoint(waypoints, isWaypointLocked);
        this.state = 'patrol';
        this.stateTimer = 0;
      } else {
        const nextId = this.getCachedNextWaypoint(waypoints, retWp.pos, dt, isWaypointLocked);
        const wp = this.getWp(waypoints, nextId);
        if (wp) this._targetPos.copy(wp.pos);
      }
    } else if (this.state === 'patrol') {
      moveSpeed = patrolSpeed;
      hasMoveTarget = true;
      const targetWp = this.getWp(waypoints, this.targetWaypointId) ?? waypoints[0];
      if (this.position.distanceTo(targetWp.pos) < 0.85) {
        this.currentWaypointId = this.targetWaypointId;
        // Occasional short listening idle for lifelike horror pacing
        if (Math.random() < 0.28) {
          this.state = 'idle';
          this.idleTimer = 1.4 + Math.random() * 1.8;
          this.stateTimer = 0;
          hasMoveTarget = false;
        } else {
          this.pickNextPatrolWaypoint(waypoints, isWaypointLocked);
          const nextWp = this.getWp(waypoints, this.targetWaypointId);
          if (nextWp) this._targetPos.copy(nextWp.pos);
        }
      } else {
        this._targetPos.copy(targetWp.pos);
      }
    }

    // Track actual displacement for smooth animation blending
    let actualMoved = 0;

    // Detect if Manjulika is currently inside one of the narrow staircase channels
    const onStairChannel =
      Math.abs(Math.abs(this.position.x) - 4.2) < 1.35 &&
      this.position.z >= 6.8 &&
      this.position.z <= 16.2;

    // Apply movement with collision checking & stuck recovery
    if (hasMoveTarget && moveSpeed > 0) {
      let dirX = this._targetPos.x - this.position.x;
      let dirZ = this._targetPos.z - this.position.z;
      const dist = Math.hypot(dirX, dirZ);

      if (this.recoverTimer > 0 && !onStairChannel) {
        this.recoverTimer -= dt;
        dirX = this.recoverDirX;
        dirZ = this.recoverDirZ;
      } else if (onStairChannel) {
        // Keep strictly centered along the staircase north-south channel so she never snags a rail
        const laneX = this.position.x < 0 ? -4.2 : 4.2;
        dirX = THREE.MathUtils.clamp((laneX - this.position.x) * 2.5, -0.45, 0.45);
        dirZ = Math.sign(this._targetPos.z - this.position.z) || 1;
        const len = Math.hypot(dirX, dirZ);
        dirX /= len;
        dirZ /= len;
      } else if (dist > 0.05) {
        dirX /= dist;
        dirZ /= dist;
      } else {
        dirX = 0;
        dirZ = 0;
      }

      const stepDist = dist > 0.05 || (this.recoverTimer > 0 && !onStairChannel)
        ? Math.min(this.recoverTimer > 0 && !onStairChannel ? moveSpeed * dt : dist, moveSpeed * dt)
        : 0;

      if (stepDist > 0.0001) {
        const beforeX = this.position.x;
        const beforeZ = this.position.z;
        const dx = dirX * stepDist;
        const dz = dirZ * stepDist;
        const blocked = moveWithCollision(this.position, dx, dz, MANJULIKA_RADIUS);
        const desiredYaw = Math.atan2(dirX, dirZ);
        this.turnToward(desiredYaw, dt, 7.5);

        if (blocked && this.recoverTimer <= 0 && !onStairChannel) {
          // Gentle perpendicular slide along obstacle/corner
          const sideSign = ((Math.floor(elapsed) + this.stuckCount) % 2 === 0) ? 1 : -1;
          const slideX = -dirZ * sideSign * stepDist * 0.8;
          const slideZ = dirX * sideSign * stepDist * 0.8;
          moveWithCollision(this.position, slideX, slideZ, MANJULIKA_RADIUS);
        }
        actualMoved = Math.hypot(this.position.x - beforeX, this.position.z - beforeZ);
      }

      // Stuck detection stays active everywhere, including on staircases
      this.stuckCheckTimer += dt;
      if (this.stuckCheckTimer >= STUCK_CHECK_INTERVAL) {
        const moved = Math.hypot(
          this.position.x - this.lastStuckCheckPos.x,
          this.position.z - this.lastStuckCheckPos.z
        );
        this.lastStuckCheckPos.copy(this.position);
        this.stuckCheckTimer = 0;

        if (moved < 0.18) {
          this.stuckCount += 1;
          if (onStairChannel) {
            // Re-center gently onto stair lane and force path refresh without leaving the stairwell
            const laneX = this.position.x < 0 ? -4.2 : 4.2;
            this.position.x = THREE.MathUtils.lerp(this.position.x, laneX, 0.5);
            this.pathRecalcTimer = 0;
            if (this.stuckCount >= 4) {
              this.pickNextPatrolWaypoint(waypoints, isWaypointLocked);
              this.stuckCount = 0;
            }
          } else if (this.stuckCount >= 2) {
            const perpSign = this.stuckCount % 2 === 0 ? 1 : -1;
            const d = Math.max(0.001, Math.hypot(this._targetPos.x - this.position.x, this._targetPos.z - this.position.z));
            const tx = (this._targetPos.x - this.position.x) / d;
            const tz = (this._targetPos.z - this.position.z) / d;
            this.recoverDirX = -tz * perpSign;
            this.recoverDirZ = tx * perpSign;
            this.recoverTimer = STUCK_RECOVERY_DURATION;
            this.pathRecalcTimer = 0;
            if (this.stuckCount >= 5 && this.state === 'patrol') {
              this.pickNextPatrolWaypoint(waypoints, isWaypointLocked);
              this.stuckCount = 0;
            }
          }
        } else {
          this.stuckCount = 0;
        }
      }
    }

    // Smooth vertical stair/floor tracking
    const stairElevation = getWalkableElevation(this.position.x, this.position.z, this.position.y);
    const desiredY =
      onStairChannel || Math.abs(stairElevation - this.position.y) > 0.05
        ? stairElevation
        : this._targetPos.y;
    this.position.y = THREE.MathUtils.damp(this.position.y, desiredY, 16, dt);

    // Deterministic timer-based voice line triggers (replaces frame-rate-dependent Math.random())
    let shouldTriggerHideLine = false;
    let shouldTriggerPatrolLine = false;

    if (this.hideLineCooldown > 0) this.hideLineCooldown -= dt;
    if (this.patrolLineCooldown > 0) this.patrolLineCooldown -= dt;

    if (isHiding && distToPlayer < 6.5 && this.hideLineCooldown <= 0) {
      shouldTriggerHideLine = true;
      this.hideLineCooldown = 11.0 + Math.random() * 5.0;
    } else if (proxCheckForPatrol(this.state, proximity) && this.patrolLineCooldown <= 0) {
      shouldTriggerPatrolLine = true;
      this.patrolLineCooldown = 14.0 + Math.random() * 7.0;
    }

    const dangerLevel =
      this.state === 'chase'
        ? Math.max(0.65, proximity)
        : this.state === 'detection'
          ? Math.max(0.45, proximity)
          : proximity * 0.85;

    // STRICT ANTI-WALL-CATCH: require immediate verified line-of-sight at capture moment!
    let caughtPlayer = false;
    if (horizDist < 1.2 && vertDist < 1.45 && !playerHiddenSafe && graceTimer <= 0) {
      if (checkLineOfSight()) {
        caughtPlayer = true;
      }
    }

    const moveSpeedNorm = dt > 0 ? THREE.MathUtils.clamp((actualMoved / dt) / chaseSpeed, 0, 1) : 0;

    return {
      state: this.state,
      prevState,
      isChasing: this.state === 'chase',
      isMoving: moveSpeedNorm > 0.08,
      moveSpeedNorm,
      justEnteredChase: prevState !== 'chase' && this.state === 'chase',
      shouldTriggerHideLine,
      shouldTriggerPatrolLine,
      distToPlayer,
      horizDist,
      vertDist,
      proximity,
      dangerLevel,
      caughtPlayer,
    };
  }

  private enterDetection(playerPos: THREE.Vector3, playerFeetY: number): void {
    this.state = 'detection';
    this.stateTimer = 0;
    this.detectionTimer = 0.28;
    this.lastKnownPos.set(playerPos.x, playerFeetY, playerPos.z);
    this.pathRecalcTimer = 0;
  }

  private enterInvestigate(playerPos: THREE.Vector3, playerFeetY: number): void {
    this.state = 'investigate';
    this.stateTimer = 0;
    this.lastKnownPos.set(playerPos.x, playerFeetY, playerPos.z);
    this.pathRecalcTimer = 0;
  }

  private enterChase(playerPos: THREE.Vector3, playerFeetY: number): void {
    this.state = 'chase';
    this.stateTimer = 0;
    this.chaseLoseTimer = 4.2;
    this.lastKnownPos.set(playerPos.x, playerFeetY, playerPos.z);
    this.pathRecalcTimer = 0;
  }

  private enterSearch(): void {
    this.state = 'search';
    this.stateTimer = 0;
    this.searchTimer = 2.6 + Math.random() * 1.4;
    this.pathRecalcTimer = 0;
  }

  private enterReturn(
    waypoints: WaypointNode[],
    isWaypointLocked: (wp: WaypointNode) => boolean
  ): void {
    this.state = 'return';
    this.stateTimer = 0;
    this.pathRecalcTimer = 0;
    this.returnWaypointId = this.findNearestWaypointId(waypoints, this.position, isWaypointLocked);
  }

  private turnToward(desiredYaw: number, dt: number, speed: number): void {
    const diff = Math.atan2(Math.sin(desiredYaw - this.yaw), Math.cos(desiredYaw - this.yaw));
    this.yaw += diff * Math.min(1, speed * dt);
  }

  private pickNextPatrolWaypoint(
    waypoints: WaypointNode[],
    isWaypointLocked: (wp: WaypointNode) => boolean
  ): void {
    const currWp = this.getWp(waypoints, this.currentWaypointId) ?? waypoints[0];
    const unlockedNeighbors = currWp.neighbors.filter((nid) => {
      const wp = this.getWp(waypoints, nid);
      return Boolean(wp && !isWaypointLocked(wp));
    });
    const pool = unlockedNeighbors.length > 0 ? unlockedNeighbors : currWp.neighbors;
    if (pool.length > 0) {
      this.targetWaypointId = pool[Math.floor(Math.random() * pool.length)];
    }
  }

  private findNearestWaypointId(
    waypoints: WaypointNode[],
    pos: THREE.Vector3,
    isWaypointLocked: (wp: WaypointNode) => boolean
  ): number {
    let bestId = 0;
    let bestDist = Infinity;
    for (const wp of waypoints) {
      if (isWaypointLocked(wp)) continue;
      const d = wp.pos.distanceToSquared(pos);
      if (d < bestDist) {
        bestDist = d;
        bestId = wp.id;
      }
    }
    return bestId;
  }

  private getCachedNextWaypoint(
    waypoints: WaypointNode[],
    goalPos: THREE.Vector3,
    dt: number,
    isWaypointLocked: (wp: WaypointNode) => boolean
  ): number {
    const startId = this.findNearestWaypointId(waypoints, this.position, () => false);
    const goalId = this.findNearestWaypointId(waypoints, goalPos, isWaypointLocked);

    if (startId === goalId) {
      this.pathCache = [goalId];
      this.pathStartId = startId;
      this.pathGoalId = goalId;
      return goalId;
    }

    this.pathRecalcTimer -= dt;
    const needsRecalc =
      this.pathRecalcTimer <= 0 ||
      this.pathGoalId !== goalId ||
      this.pathStartId !== startId ||
      this.pathCache.length < 2;

    if (needsRecalc) {
      this.pathRecalcTimer = PATH_RECALC_INTERVAL;
      this.pathStartId = startId;
      this.pathGoalId = goalId;
      this.pathCache = this.computePathBFS(waypoints, startId, goalId, isWaypointLocked);
    }

    // Return next step along cached path
    if (this.pathCache.length >= 2 && this.pathCache[0] === startId) {
      return this.pathCache[1];
    }
    return this.pathCache[0] ?? startId;
  }

  private computePathBFS(
    waypoints: WaypointNode[],
    startId: number,
    goalId: number,
    isWaypointLocked: (wp: WaypointNode) => boolean
  ): number[] {
    const queue: number[][] = [[startId]];
    const visited = new Set<number>([startId]);

    while (queue.length > 0) {
      const path = queue.shift()!;
      const curr = path[path.length - 1];
      if (curr === goalId) return path;

      const node = this.getWp(waypoints, curr);
      if (!node) continue;
      for (const next of node.neighbors) {
        if (visited.has(next)) continue;
        const nextWp = this.getWp(waypoints, next);
        if (!nextWp) continue;
        if (next !== goalId && isWaypointLocked(nextWp)) continue;
        visited.add(next);
        queue.push([...path, next]);
      }
    }
    return [startId];
  }
}

function proxCheckForPatrol(state: ManjulikaAIState, proximity: number): boolean {
  return (state === 'patrol' || state === 'return' || state === 'idle') && proximity > 0.16;
}
