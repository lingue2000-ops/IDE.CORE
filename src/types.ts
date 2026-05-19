export interface Exercise {
  id: string;
  title: string;
  description: string;
  html: string;
  css: string;
  js: string;
  data?: string;
  category?: string;
}

export interface PlaygroundState {
  html: string;
  css: string;
  js: string;
  data: string;
}
