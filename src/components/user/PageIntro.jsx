import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

/**
 * Compact page bar: a small icon, the page name and a one-line purpose.
 * It replaces oversized hero headings with a quiet label of what the page is for.
 */
export const PageIntro = ({ icon, title, description, meta, action, sx }) => (
  <Box
    component="header"
    sx={{
      display: "flex",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 1.25,
      ...sx,
    }}
  >
    {icon && (
      <Box
        aria-hidden="true"
        sx={{
          width: 30,
          height: 30,
          flexShrink: 0,
          borderRadius: "9px",
          display: "grid",
          placeItems: "center",
          color: "primary.main",
          bgcolor: "color-mix(in srgb, var(--primary) 10%, transparent)",
          border: 1,
          borderColor: "color-mix(in srgb, var(--primary) 20%, transparent)",
        }}
      >
        {icon}
      </Box>
    )}

    <Box
      sx={{
        minWidth: 0,
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        columnGap: 0.9,
        rowGap: 0.15,
      }}
    >
      <Typography
        component="h1"
        sx={{
          fontFamily: "var(--font-display)",
          fontSize: "0.95rem",
          fontWeight: 700,
          letterSpacing: "-0.01em",
          lineHeight: 1.25,
          color: "text.primary",
        }}
      >
        {title}
      </Typography>
      {description && (
        <>
          <Box
            component="span"
            aria-hidden="true"
            sx={{ color: "text.muted", fontSize: 12, lineHeight: 1.25 }}
          >
            ·
          </Box>
          <Typography
            component="p"
            sx={{ m: 0, fontSize: 11.5, lineHeight: 1.4, color: "text.secondary" }}
          >
            {description}
          </Typography>
        </>
      )}
    </Box>

    {(meta || action) && (
      <Box
        sx={{
          ml: "auto",
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        {meta}
        {action}
      </Box>
    )}
  </Box>
);

export default PageIntro;
