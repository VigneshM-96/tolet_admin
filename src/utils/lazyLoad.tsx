import { Suspense, type JSX, type LazyExoticComponent } from "react";
import LoadingFallback from "../components/ui/LoadingFallback";

export function lazyLoad(Component: LazyExoticComponent<() => JSX.Element>) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Component />
    </Suspense>
  );
}