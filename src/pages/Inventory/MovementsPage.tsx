import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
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
import PageHeader from "../../components/common/PageHeader";
import { useComponentsData, useComponentMovements, useProjectMovements } from "../../hooks/useInventoryData";
import { useInventoryMutations } from "../../hooks/useInventoryMutations";
import type { RecordStockUsageRequest } from "../../types/api/inventory";

const MovementsPage = () => {
  const { data: components = [], isLoading: componentsLoading, isError: componentsError } = useComponentsData();
  const { recordUsageMutation } = useInventoryMutations();

  const [componentId, setComponentId] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [purpose, setPurpose] = useState("");
  const [projectName, setProjectName] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [appliedProject, setAppliedProject] = useState("");

  const activeComponents = components.filter((item) => item.active);
  const selectedComponentId = componentId || activeComponents[0]?.id || 0;



  const { data: movements = [], isLoading: movementsLoading, isError: movementsError } =
    useComponentMovements(selectedComponentId);
  const {
    data: projectMovements = [],
    isLoading: projectLoading,
    isError: projectError,
  } = useProjectMovements(appliedProject);

  const selectedComponent = components.find((item) => item.id === selectedComponentId);

  const recordUsage = async () => {
    if (!selectedComponentId || !purpose.trim() || Number(quantity) <= 0) {
      setFormError("Select a component, enter a purpose and provide a quantity greater than zero.");
      return;
    }

    if (selectedComponent && Number(quantity) > selectedComponent.currentStock) {
      setFormError(`Only ${selectedComponent.currentStock} ${selectedComponent.stockUnit} is currently available.`);
      return;
    }

    const request: RecordStockUsageRequest = {
      componentId: selectedComponentId,
      quantity: Number(quantity),
      purpose: purpose.trim(),
      projectName: projectName.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    try {
      await recordUsageMutation.mutateAsync(request);
      setQuantity(1);
      setPurpose("");
      setProjectName("");
      setNotes("");
      setFormError("");
    } catch {
      setFormError("Could not record usage. Check available stock and try again.");
    }
  };

  return (
    <Box>
      <PageHeader
        title="Stock movements"
        subtitle="Record component usage and review where your inventory is going."
      />

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Typography variant="h6" fontWeight={700} mb={2}>
          Record component usage
        </Typography>

        <Stack spacing={2}>
          {componentsError && (
            <Alert severity="error">
              Could not load components. Check the backend connection.
            </Alert>
          )}
          {!componentsError && !componentsLoading && activeComponents.length === 0 && (
            <Alert severity="info">
              Add an active component before recording stock usage.
            </Alert>
          )}
          {formError && <Alert severity="error">{formError}</Alert>}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              select
              label="Component"
              fullWidth
              value={componentId || ""}
              disabled={componentsLoading || componentsError || activeComponents.length === 0}
              onChange={(event) => setComponentId(Number(event.target.value))}
            >
              {activeComponents.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name} — {item.currentStock} {item.stockUnit} available
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Quantity used"
              type="number"
              fullWidth
              value={quantity}
              inputProps={{ min: 0.001, step: "0.001" }}
              onChange={(event) => setQuantity(Number(event.target.value))}
            />
          </Stack>

          {selectedComponent && (
            <Typography variant="caption" color="text.secondary">
              Available stock: {selectedComponent.currentStock} {selectedComponent.stockUnit}
            </Typography>
          )}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Purpose"
              required
              fullWidth
              placeholder="e.g. Drawer smart lock"
              value={purpose}
              onChange={(event) => setPurpose(event.target.value)}
            />
            <TextField
              label="Project name (optional)"
              fullWidth
              placeholder="e.g. Smart Drawer Lock"
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
            />
          </Stack>

          <TextField
            label="Notes (optional)"
            fullWidth
            multiline
            minRows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />

          <Box>
            <Button
              variant="contained"
              onClick={() => void recordUsage()}
              disabled={recordUsageMutation.isPending || componentsLoading || componentsError || activeComponents.length === 0}
            >
              {recordUsageMutation.isPending ? "Recording..." : "Record usage"}
            </Button>
          </Box>
        </Stack>
      </Paper>

      <Typography variant="h6" fontWeight={700} mb={2}>
        Component movement history
      </Typography>

      <Paper variant="outlined" sx={{ mb: 3 }}>
        {movementsError ? (
          <Alert severity="error" sx={{ m: 2 }}>Could not load component movement history.</Alert>
        ) : movementsLoading ? (
          <Box display="flex" justifyContent="center" py={5}><CircularProgress /></Box>
        ) : componentsError ? (
          <Box textAlign="center" py={5}>
            <Typography color="text.secondary">
              Load components before viewing movement history.
            </Typography>
          </Box>
        ) : !componentId ? (
          <Box textAlign="center" py={5}>
            <Typography color="text.secondary">
              Select a component to view its movement history.
            </Typography>
          </Box>
        ) : movements.length === 0 ? (
          <Box textAlign="center" py={5}>
            <Typography color="text.secondary">No movements recorded for this component yet.</Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Movement</TableCell>
                  <TableCell>Quantity change</TableCell>
                  <TableCell>Purpose</TableCell>
                  <TableCell>Project</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {movements.map((movement) => (
                  <TableRow key={movement.id} hover>
                    <TableCell>{new Date(movement.movementDate).toLocaleString()}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={movement.movementType}
                        color={movement.movementType === "USAGE" ? "warning" : movement.movementType === "PURCHASE" ? "success" : "default"}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight={700} color={Number(movement.quantityChange) < 0 ? "warning.main" : "success.main"}>
                        {Number(movement.quantityChange) > 0 ? "+" : ""}
                        {movement.quantityChange}
                      </Typography>
                    </TableCell>
                    <TableCell>{movement.purpose || "—"}</TableCell>
                    <TableCell>{movement.projectName || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Typography variant="h6" fontWeight={700} mb={2}>
        Search by project
      </Typography>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField
            size="small"
            fullWidth
            label="Project name"
            placeholder="Enter exact project name"
            value={projectSearch}
            onChange={(event) => setProjectSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") setAppliedProject(projectSearch.trim());
            }}
          />
          <Button
            variant="outlined"
            onClick={() => setAppliedProject(projectSearch.trim())}
            disabled={!projectSearch.trim()}
          >
            Search
          </Button>
        </Stack>

        {projectError && <Alert severity="error" sx={{ mt: 2 }}>Could not load project movements.</Alert>}
        {appliedProject && (
          <Box mt={2}>
            <Typography variant="subtitle2" mb={1}>
              Results for: {appliedProject}
            </Typography>
            {projectLoading ? (
              <CircularProgress size={24} />
            ) : projectMovements.length === 0 ? (
              <Typography variant="body2" color="text.secondary">No movements found for this project.</Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Component</TableCell>
                      <TableCell>Movement</TableCell>
                      <TableCell>Quantity change</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {projectMovements.map((movement) => (
                      <TableRow key={movement.id}>
                        <TableCell>{new Date(movement.movementDate).toLocaleString()}</TableCell>
                        <TableCell>{movement.componentName}</TableCell>
                        <TableCell>{movement.movementType}</TableCell>
                        <TableCell>{movement.quantityChange}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default MovementsPage;
