declare module 'react-svg-pan-zoom' {
  import React from 'react';

  export interface TransformWrapperProps {
    initialScale?: number;
    initialPositionX?: number;
    initialPositionY?: number;
    panning?: {
      disabled?: boolean;
    };
    pinch?: {
      disabled?: boolean;
    };
    wheel?: {
      disabled?: boolean;
    };
    children: React.ReactNode;
  }

  export function TransformWrapper(props: TransformWrapperProps): JSX.Element;

  export function TransformComponent({ children }: { children: React.ReactNode }): JSX.Element;
}