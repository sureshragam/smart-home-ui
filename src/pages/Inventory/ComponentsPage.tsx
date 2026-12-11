import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import PageHeader from "../../components/common/PageHeader";
import { useComponentsData } from "../../hooks/useInventoryData";
import { useInventoryMutations } from "../../hooks/useInventoryMutations";
import type {
  AddComponentRequest,
  ComponentResponse,
} from "../../types/api/inventory";

const categories = [
  "Microcontroller",
  "Sensor",
  "Power Supply",
  "Connectivity",
  "Actuator",
  "Passive Component",
  "Wiring",
  "Other",
];

const emptyForm: AddComponentRequest = {
  name: "",
  category: "Other",
  sku: "",
  manufacturer: "",
  description: "",
  stockUnit: "pcs",
  minimumStock: 0,
};

const ComponentsPage = () => {
  const { data: components = [], isLoading, isError } = useComponentsData();
  const { addComponentMutation, updateComponentMutation } = useInventoryMutations();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ComponentResponse | null>(null);
  const [form, setForm] = useState<AddComponentRequest>(emptyForm);
  const [formError, setFormError] = useState("");

  const filteredComponents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return components.filter((item) => {
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term) ||
        (item.sku ?? "").toLowerCase().includes(term);
      const matchesFilter =
        filter === "ALL" ||
        (filter === "LOW" && item.lowStock) ||
        (filter === "ACTIVE" && item.active) ||
        (filter === "INACTIVE" && !item.active);
      return matchesSearch && matchesFilter;
    });
  }, [components, search, filter]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setDialogOpen(true);
  };

  const openEdit = (item: ComponentResponse) => {
    setEditing(item);
    setForm({
      name: item.name,
      category: item.category,
      sku: item.sku ?? "",
      manufacturer: item.manufacturer ?? "",
      description: item.description ?? "",
      stockUnit: item.stockUnit,
      minimumStock: item.minimumStock,
    });
    setFormError("");
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (addComponentMutation.isPending || updateComponentMutation.isPending) return;
    setDialogOpen(false);
  };

  const saveComponent = async () => {
    if (!form.name.trim() || !form.category.trim() || !form.stockUnit.trim()) {
      setFormError("Name, category and stock unit are required.");
      return;
    }
    if (Number(form.minimumStock) < 0 || !Number.isFinite(Number(form.minimumStock))) {
      setFormError("Minimum stock must be zero or greater.");
      return;
    }

    const request: AddComponentRequest = {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      stockUnit: form.stockUnit.trim(),
      minimumStock: Number(form.minimumStock),
      sku: form.sku?.trim() || undefined,
      manufacturer: form.manufacturer?.trim() || undefined,
      description: form.description?.trim() || undefined,
    };

    try {
      if (editing) {
        await updateComponentMutation.mutateAsync({
          id: editing.id,
          request: { ...request, active: editing.active },
        });
      } else {
        await addComponentMutation.mutateAsync(request);
      }
      setDialogOpen(false);
    } catch {
      setFormError("Unable to save the component. Please check the details and try again.");
    }
  };

  const saving = addComponentMutation.isPending || updateComponentMutation.isPending;

  return (
    <Box>
      <PageHeader
        title="Components"
        subtitle="Maintain your IoT parts catalogue and monitor available stock."
      />

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        spacing={2}
        mb={3}
      >
        <TextField
          size="small"
          placeholder="Search name, category or SKU..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          sx={{ width: { xs: "100%", sm: 340 } }}
          InputProps={{
            startAdornment: <SearchRoundedIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />,
          }}
        />
        <Stack direction="row" spacing={1}>
          <TextField
            select
            size="small"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            sx={{ minWidth: 145 }}
          >
            <MenuItem value="ALL">All components</MenuItem>
            <MenuItem value="LOW">Low stock</MenuItem>
            <MenuItem value="ACTIVE">Active</MenuItem>
            <MenuItem value="INACTIVE">Inactive</MenuItem>
          </TextField>
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openAdd}>
            Add component
          </Button>
        </Stack>
      </Stack>

      {isError && <Alert severity="error" sx={{ mb: 2 }}>Could not load components from the server.</Alert>}

      <Paper variant="outlined" sx={{ overflow: "hidden" }}>
        {isLoading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress />
          </Box>
        ) : isError ? (
          <Box textAlign="center" py={8} px={2}>
            <Typography variant="h6" fontWeight={650}>
              Unable to load components
            </Typography>
            <Typography color="text.secondary" variant="body2" mt={1}>
              Check the backend connection and try again.
            </Typography>
          </Box>
        ) : filteredComponents.length === 0 ? (
          <Box textAlign="center" py={8} px={2}>
            <Typography variant="h6" fontWeight={650}>No components found</Typography>
            <Typography color="text.secondary" variant="body2" mt={1}>
              Add your first IoT component or adjust the search filter.
            </Typography>
            <Button variant="contained" startIcon={<AddRoundedIcon />} sx={{ mt: 2 }} onClick={openAdd}>
              Add component
            </Button>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Component</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Available stock</TableCell>
                  <TableCell>Minimum stock</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredComponents.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Typography fontWeight={650}>{item.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {[item.manufacturer, item.sku].filter(Boolean).join(" · ") || "No SKU"}
                      </Typography>
                    </TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>
                      <Typography fontWeight={650} color={item.lowStock ? "warning.main" : "text.primary"}>
                        {item.currentStock} {item.stockUnit}
                      </Typography>
                    </TableCell>
                    <TableCell>{item.minimumStock} {item.stockUnit}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.75} flexWrap="wrap">
                        <Chip
                          size="small"
                          label={item.active ? "Active" : "Inactive"}
                          color={item.active ? "success" : "default"}
                        />
                        {item.lowStock && <Chip size="small" label="Low stock" color="warning" />}
                      </Stack>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton aria-label={`Edit ${item.name}`} onClick={() => openEdit(item)}>
                        <EditRoundedIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit component" : "Add component"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              label="Component name"
              required
              fullWidth
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            <TextField
              select
              label="Category"
              required
              fullWidth
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
            >
              {categories.map((category) => (
                <MenuItem key={category} value={category}>{category}</MenuItem>
              ))}
            </TextField>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="SKU"
                fullWidth
                value={form.sku ?? ""}
                onChange={(event) => setForm({ ...form, sku: event.target.value })}
              />
              <TextField
                label="Manufacturer"
                fullWidth
                value={form.manufacturer ?? ""}
                onChange={(event) => setForm({ ...form, manufacturer: event.target.value })}
              />
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Stock unit"
                required
                fullWidth
                placeholder="pcs, metre, pack..."
                value={form.stockUnit}
                onChange={(event) => setForm({ ...form, stockUnit: event.target.value })}
              />
              <TextField
                label="Minimum stock"
                type="number"
                required
                fullWidth
                inputProps={{ min: 0, step: "0.001" }}
                value={form.minimumStock}
                onChange={(event) => setForm({ ...form, minimumStock: Number(event.target.value) })}
              />
            </Stack>
            <TextField
              label="Description"
              fullWidth
              multiline
              minRows={2}
              value={form.description ?? ""}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
            {editing && (
              <Alert severity="info">
                Current stock is updated through purchases and stock usage, not by editing the component.
              </Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeDialog} disabled={saving}>Cancel</Button>
          <Button variant="contained" onClick={saveComponent} disabled={saving}>
            {saving ? "Saving..." : editing ? "Save changes" : "Add component"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ComponentsPage;
