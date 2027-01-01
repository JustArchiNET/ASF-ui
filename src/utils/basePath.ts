/**
 * The path ASF serves the interface from, "/" unless ASF runs below a path prefix.
 * Built scripts are always in "<base>/scripts/", so their own address tells us the base.
 */
export const basePath = import.meta.env.DEV ? '/' : new URL(/* @vite-ignore */ '../', import.meta.url).pathname;
