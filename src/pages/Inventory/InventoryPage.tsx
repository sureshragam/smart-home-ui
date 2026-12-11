import { useMemo } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import ShoppingCartRoundedIcon from "@mui/icons-material/ShoppingCartRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import { useComponentsData, useLowStockComponents, usePurchasesData } from "../../hooks/useInventoryData";

const SummaryCard = ({
  title,
  value,
  subtitle,
  icon,
  accent,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  accent: string;
}) => (
  <Card sx={{ height: "100%", border: 1, borderColor: "divider" }}>
    <CardContent sx={{ p: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography color="text.secondary" variant="body2" fontWeight={600}>
          {title}
        </Typography>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            display: "grid",
            placeItems: "center",
            color: accent,
            bgcolor: `${accent}18`,
          }}
        >
          {icon}
        </Box>
      </Stack>
      <Typography variant="h4" fontWeight={750} mt={2}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {subtitle}
      </Typography>
    </CardContent>
  </Card>
);

const InventoryPage = () => {
  const navigate = useNavigate();
  const componentsQuery = useComponentsData();
  const lowStockQuery = useLowStockComponents();
  const purchasesQuery = usePurchasesData();

  const components = useMemo(() => componentsQuery.data ?? [], [componentsQuery.data]);
  const lowStock = lowStockQuery.data ?? [];
  const purchases = purchasesQuery.data ?? [];

  const activeCount = useMemo(
    () => components.filter((item) => item.active).length,
    [components],
  );

  const recentPurchases = [...purchases]
    .sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate))
    .slice(0, 5);

  const isLoading =
    componentsQuery.isLoading || lowStockQuery.isLoading || purchasesQuery.isLoading;

  return (
    <Box>
      <PageHeader
        title="IoT Inventory"
        subtitle="Track your components, purchases, stock levels and project usage."
      />

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mb={3}>
        <Button
          variant="contained"
          startIcon={<Inventory2RoundedIcon />}
          onClick={() => navigate("/inventory/components")}
        >
          Manage components
        </Button>
        <Button
          variant="outlined"
          startIcon={<ShoppingCartRoundedIcon />}
          onClick={() => navigate("/inventory/purchases")}
        >
          View purchases
        </Button>
      </Stack>

      {(componentsQuery.isError || lowStockQuery.isError || purchasesQuery.isError) && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Some inventory information could not be loaded. Check the backend connection and refresh.
        </Alert>
      )}

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
              <SummaryCard
                title="Total components"
                value={components.length}
                subtitle={`${activeCount} active components`}
                icon={<Inventory2RoundedIcon />}
                accent="#64b5f6"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
              <SummaryCard
                title="Low stock alerts"
                value={lowStock.length}
                subtitle="Components at or below minimum stock"
                icon={<WarningAmberRoundedIcon />}
                accent="#ffb74d"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
              <SummaryCard
                title="Recorded purchases"
                value={purchases.length}
                subtitle="All purchase records"
                icon={<ShoppingCartRoundedIcon />}
                accent="#81c784"
              />
            </Grid>
          </Grid>

          <Grid container spacing={2.5} mt={0.5}>
            <Grid size={{ xs: 12, lg: 6 }}>
              <Card sx={{ height: "100%", border: 1, borderColor: "divider" }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" fontWeight={700}>
                      Low stock
                    </Typography>
                    <Chip label={`${lowStock.length} items`} color={lowStock.length ? "warning" : "success"} size="small" />
                  </Stack>
                  {lowStock.length === 0 ? (
                    <Alert severity="success">All components are above their minimum stock levels.</Alert>
                  ) : (
                    <Stack spacing={1.5}>
                      {lowStock.slice(0, 6).map((item) => (
                        <Stack
                          key={item.id}
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ py: 1, borderBottom: 1, borderColor: "divider" }}
                        >
                          <Box>
                            <Typography fontWeight={600}>{item.name}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.category}
                            </Typography>
                          </Box>
                          <Box textAlign="right">
                            <Typography fontWeight={700} color="warning.main">
                              {item.currentStock} {item.stockUnit}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Min. {item.minimumStock}
                            </Typography>
                          </Box>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                  <Button
                    sx={{ mt: 2 }}
                    endIcon={<ArrowForwardRoundedIcon />}
                    onClick={() => navigate("/inventory/components")}
                  >
                    View components
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, lg: 6 }}>
              <Card sx={{ height: "100%", border: 1, borderColor: "divider" }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} mb={2}>
                    Recent purchases
                  </Typography>
                  {recentPurchases.length === 0 ? (
                    <Alert severity="info">No purchases recorded yet.</Alert>
                  ) : (
                    <Stack spacing={1.5}>
                      {recentPurchases.map((purchase) => (
                        <Stack
                          key={purchase.id}
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ py: 1, borderBottom: 1, borderColor: "divider" }}
                        >
                          <Box>
                            <Typography fontWeight={600}>
                              {purchase.vendor || `Purchase #${purchase.id}`}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {purchase.purchaseDate} · {purchase.items.length} item(s)
                            </Typography>
                          </Box>
                          <Box textAlign="right">
                            <Typography fontWeight={700}>
                              ₹{Number(purchase.totalAmount).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                            </Typography>
                            <Chip
                              size="small"
                              label={purchase.status}
                              color={purchase.status === "COMPLETED" ? "success" : "default"}
                            />
                          </Box>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                  <Button
                    sx={{ mt: 2 }}
                    endIcon={<ArrowForwardRoundedIcon />}
                    onClick={() => navigate("/inventory/purchases")}
                  >
                    View all purchases
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default InventoryPage;
