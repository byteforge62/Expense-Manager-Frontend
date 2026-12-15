import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

const srOnly = {
  position: "absolute",
  width: 1,
  height: 1,
  p: 0,
  m: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};

/**
 * The topbar already names the page, so this no longer draws a title row.
 * It keeps the page name and purpose for screen readers and lays out only
 * the page's meta and primary actions in a quiet right-aligned strip.
 */
export const PageIntro = ({ title, description, meta, action, sx }) => (
  <Box
    component="header"
    sx={{
      display: "flex",
      alignItems: "center",
      flexWrap: "wrap",
      justifyContent: { xs: "flex-start", sm: "flex-end" },
      gap: 1,
      "& > *": { maxWidth: "100%" },
      "&:empty": { display: "none" },
      ...sx,
    }}
  >
    <Box sx={srOnly}>
      <Typography component="h1" sx={{ m: 0, fontSize: "inherit" }}>
        {title}
      </Typography>
      {description && (
        <Typography component="p" sx={{ m: 0, fontSize: "inherit" }}>
          {description}
        </Typography>
      )}
    </Box>

    {meta}
    {action}
  </Box>
);

export default PageIntro;
