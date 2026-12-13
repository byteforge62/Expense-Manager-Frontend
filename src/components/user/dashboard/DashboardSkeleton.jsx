import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Skeleton from "@mui/material/Skeleton";

/* ── Loading placeholder shaped like the hero, the dock and the mosaic ── */

export const DashboardSkeleton = () => (
  <Stack spacing={2.5}>
    <Box>
      <Skeleton variant="text" height={30} width="24%" />
      <Skeleton variant="text" height={15} width="42%" />
    </Box>

    {/* The statement hero. */}
    <Skeleton variant="rectangular" height={240} sx={{ borderRadius: "16px" }} />

    {/* The feature dock: one row of icon keys above the data bands. */}
    <Box>
      <Skeleton variant="text" height={18} width="16%" />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(4, minmax(0, 1fr))",
            lg: "repeat(7, minmax(0, 1fr))",
          },
          gap: 1,
          mt: 1,
        }}
      >
        {Array.from({ length: 7 }).map((_, index) => (
          <Skeleton
            key={index}
            variant="rounded"
            height={84}
            sx={{ borderRadius: "12px" }}
          />
        ))}
      </Box>
    </Box>

    {/* The analysis band, then the uneven pairs below it. */}
    <Skeleton variant="rectangular" height={150} sx={{ borderRadius: "12px" }} />

    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "repeat(12, minmax(0, 1fr))" },
        columnGap: 2.5,
        rowGap: 2,
        alignItems: "start",
      }}
    >
      <Skeleton
        variant="rectangular"
        height={190}
        sx={{ borderRadius: "12px", gridColumn: { lg: "span 5" } }}
      />
      <Skeleton
        variant="rectangular"
        height={190}
        sx={{ borderRadius: "12px", gridColumn: { lg: "span 7" } }}
      />
    </Box>
  </Stack>
);
