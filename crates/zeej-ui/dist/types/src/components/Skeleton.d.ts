/** Skeleton loading — never a bare spinner. */
export declare function Skeleton({ width, height, radius }: {
    width?: string | number;
    height?: string | number;
    radius?: number;
}): import("react").JSX.Element;
/** Skeleton for a whole card (title + lines), matching the card shape. */
export declare function SkeletonCard({ lines }: {
    lines?: number;
}): import("react").JSX.Element;
