var e=`import { Toaster as Sonner, toast, type ToasterProps } from "sonner";
import { InfoGlyph, RainGlyph, RiceGlyph, CloseGlyph, SpinnerGlyph } from "./glyphs";

/** shadcn Toaster: unstyled sonner wearing the gz-toast skin. Warnings use the rain glyph, never red. */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      gap={10}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "gz-toast",
          success: "gz-toast--success",
          info: "gz-toast--info",
          warning: "gz-toast--warning",
          error: "gz-toast--error",
        },
      }}
      icons={{
        success: <RiceGlyph style={{ color: "var(--gz-success)" }} />,
        info: <InfoGlyph style={{ color: "var(--gz-outline)" }} />,
        warning: <RainGlyph style={{ color: "var(--gz-info)" }} />,
        error: <CloseGlyph style={{ color: "var(--gz-danger)" }} />,
        loading: <SpinnerGlyph style={{ color: "var(--gz-outline)" }} />,
      }}
      {...props}
    />
  );
}

export { Toaster, toast };
`;export{e as default};