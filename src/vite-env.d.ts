/// <reference types="vite/client" />
declare module '*.svg' {
  const styles: Record<string, string>;
  const src: string;

}

declare module "*.css" {
  const content: Record<string, string>;
  export default content;
}

declare module "*.scss" {
  const content: Record<string, string>;
  export default content;
}

