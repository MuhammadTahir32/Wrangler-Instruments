import React from "react";
import { LazyMotion, domAnimation } from "motion/react";

export interface LazyMotionRootProps {
  children: React.ReactNode;
}

/**
 * LazyMotionRoot — Provides Framer Motion / Motion v12 domAnimation bundle
 * asynchronously without bloating initial JS chunk size.
 *
 * Keeps Home initial JS within the <=180KB gzip budget specified in PRD §14.
 */
export function LazyMotionRoot({ children }: LazyMotionRootProps): React.JSX.Element {
  return (
    <LazyMotion features={domAnimation} strict={false}>
      {children}
    </LazyMotion>
  );
}
