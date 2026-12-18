import { useMediaQuery } from "@/hooks/use-media-query";

/** True pada layar di bawah breakpoint md (768px). */
export const useIsMobile = () => useMediaQuery("(max-width: 767px)");
