// Minimal module declarations for Vite CSS imports without requiring
// "types": ["vite/client"], which fails TS2688 under resolvers that do not
// follow package.json subpath exports for compilerOptions.types.
declare module '*.css';
