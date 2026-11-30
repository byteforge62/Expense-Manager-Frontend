import Box from "@mui/material/Box";

import { Hero } from "../landing/Hero";
import { QuickLinks } from "../landing/QuickLinks";
import { CapabilityStrip } from "../landing/CapabilityStrip";
import { Modules } from "../landing/Modules";
import { ProductTour } from "../landing/ProductTour";
import { HowItWorks } from "../landing/HowItWorks";
import { FeatureSections } from "../landing/FeatureSections";
import { StackSection } from "../landing/StackSection";
import { Notes } from "../landing/Notes";
import { Start } from "../landing/Start";
import { Footer } from "./Footer";

export const Content = () => (
  <Box
    sx={{
      bgcolor: "var(--pub-bg)",
      color: "var(--pub-fg)",
      minHeight: "100vh",
      width: "100%",
      overflowX: "clip",
    }}
  >
    <Hero />
    <QuickLinks />
    <CapabilityStrip />
    <Modules />
    <ProductTour />
    <HowItWorks />
    <FeatureSections />
    <StackSection />
    <Notes />
    <Start />
    <Footer />
  </Box>
);
