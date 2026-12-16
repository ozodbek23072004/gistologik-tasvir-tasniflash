import { AppBackground } from "@/components/layout/AppBackground";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ImagePickPage } from "@/pages/ImagePickPage";

export function App() {
  return (
    <ThemeProvider>
      <AppBackground />
      <ImagePickPage />
    </ThemeProvider>
  );
}
