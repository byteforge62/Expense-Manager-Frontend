import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";

// Placeholders shown while a lazy page chunk loads. No overlay, nothing blocked.

// Pill placeholders shaped like tabs or filter chips.
const PillRow = ({ count = 4 }) => (
  <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
    {Array.from({ length: count }, (_, index) => (
      <Skeleton
        key={index}
        variant="rounded"
        height={30}
        width={104}
        sx={{ borderRadius: "999px" }}
      />
    ))}
  </Stack>
);

export const PageSkeleton = ({ rows = 3 }) => (
  <Box role="status" aria-label="Loading page" sx={{ width: "100%", py: 1 }}>
    <Stack spacing={1.25} sx={{ mb: 2.5 }}>
      <Skeleton variant="text" height={32} width="28%" />
      <Skeleton variant="text" height={16} width="46%" />
    </Stack>

    <Box sx={{ mb: 2.5 }}>
      <PillRow />
    </Box>

    <Stack spacing={2}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton
          key={index}
          variant="rounded"
          height={index === 0 ? 132 : 88}
          sx={{ borderRadius: "12px" }}
        />
      ))}
    </Stack>
  </Box>
);

// Centered card for the public auth screens.
export const AuthSkeleton = () => (
  <Box
    role="status"
    aria-label="Loading page"
    sx={{
      minHeight: "calc(100vh - 64px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      px: 2,
    }}
  >
    <Stack
      spacing={2.5}
      sx={{
        width: "100%",
        maxWidth: 420,
        p: 4,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        bgcolor: "background.paper",
      }}
    >
      <Skeleton variant="text" height={34} width="62%" sx={{ mx: "auto" }} />
      <Skeleton variant="text" height={16} width="86%" sx={{ mx: "auto" }} />
      <Skeleton variant="rounded" height={52} sx={{ borderRadius: "8px" }} />
      <Skeleton variant="rounded" height={52} sx={{ borderRadius: "8px" }} />
      <Skeleton variant="rounded" height={46} sx={{ borderRadius: "8px" }} />
    </Stack>
  </Box>
);

// Rows for list-heavy pages.
export const TableSkeleton = ({ rows = 6 }) => (
  <Box role="status" aria-label="Loading page" sx={{ width: "100%", py: 1 }}>
    <Skeleton variant="text" height={32} width="26%" sx={{ mb: 2 }} />
    <Stack spacing={1}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton
          key={index}
          variant="rounded"
          height={48}
          sx={{ borderRadius: "10px" }}
        />
      ))}
    </Stack>
  </Box>
);
