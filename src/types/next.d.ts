declare module 'next' {
  export type Metadata = any;
  export type NextConfig = any;
}
declare module 'next/link' {
  const Link: any;
  export default Link;
}
declare module 'next/font/google' {
  export const Geist: any;
  export const Geist_Mono: any;
}
declare module 'next/navigation' {
  export function usePathname(): string;
  export function useRouter(): any;
}
