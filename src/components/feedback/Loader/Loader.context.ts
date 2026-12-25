"use client";
import { createContext, useContext } from "react";
import type { LoaderAnimation, LoaderRepresentation } from "./Loader.types";

/** Shared loading config provided by `Loader` and read by Items and standalone representations. */
export interface LoaderContextValue {
  loading: boolean;
  representation: LoaderRepresentation;
  animation: LoaderAnimation;
}

const DEFAULTS: LoaderContextValue = {
  loading: true,
  representation: "skeleton",
  animation: "pulse",
};

export const LoaderContext = createContext<LoaderContextValue>(DEFAULTS);

/** Reads the surrounding Loader's config; falls back to defaults outside a Loader. */
export function useLoaderContext(): LoaderContextValue {
  return useContext(LoaderContext);
}
