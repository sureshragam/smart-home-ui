import { useState } from "react";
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
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PageHeader from "../../components/common/PageHeader";
import {
	useComponentsData,
	usePurchasesData,
	useStoresData,
} from "../../hooks/useInventoryData";
import { useInventoryMutations } from "../../hooks/useInventoryMutations";
import type {
	CreatePurchaseRequest,
	PurchaseItemRequest,
} from "../../types/api/inventory";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { useNavigate } from "react-router-dom";

interface PurchaseLine extends PurchaseItemRequest {
	rowId: number;
}

const newLine = (componentId = 0): PurchaseLine => ({
	rowId: Date.now() + Math.random(),
	componentId,
	quantity: 1,
	purchaseUnit: "pcs",
	conversionFactor: 1,
	unitPrice: 0,
});

const today = () => new Date().toISOString().slice(0, 10);

const PurchasesPage = () => {
	const {
		data: components = [],
		isLoading: componentsLoading,
		isError: componentsError,
	} = useComponentsData();
	const {
		data: purchases = [],
		isLoading: purchasesLoading,
		isError,
	} = usePurchasesData();
	const { data: stores = [] } = useStoresData();
	const { createPurchaseMutation, completePurchaseMutation } =
		useInventoryMutations();

	const [dialogOpen, setDialogOpen] = useState(false);
	const [purchaseDate, setPurchaseDate] = useState(today());
	const [storeSelection, setStoreSelection] = useState("");
	const [newStoreName, setNewStoreName] = useState("");
	const [isOtherStore, setIsOtherStore] = useState(false);
	const [orderReference, setOrderReference] = useState("");
	const [notes, setNotes] = useState("");
	const [items, setItems] = useState<PurchaseLine[]>([newLine()]);
	const [formError, setFormError] = useState("");
	const navigate = useNavigate();

	const activeComponents = components.filter((component) => component.active);
	const total = items.reduce(
		(sum, item) =>
			sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
		0,
	);

	const openDialog = () => {
		setPurchaseDate(today());
		setStoreSelection("");
		setNewStoreName("");
		setIsOtherStore(false);
		setOrderReference("");
		setNotes("");
		setItems([newLine(activeComponents[0]?.id ?? 0)]);
		setFormError("");
		setDialogOpen(true);
	};

	const updateItem = (rowId: number, changes: Partial<PurchaseLine>) => {
		setItems((current) =>
			current.map((item) =>
				item.rowId === rowId ? { ...item, ...changes } : item,
			),
		);
	};

	const savePurchase = async () => {
		if (!purchaseDate || items.length === 0) {
			setFormError("Purchase date and at least one item are required.");
			return;
		}

		for (const item of items) {
			if (
				!item.componentId ||
				!item.purchaseUnit.trim() ||
				Number(item.quantity) <= 0 ||
				Number(item.conversionFactor) <= 0 ||
				Number(item.unitPrice) < 0
			) {
				setFormError(
					"Check each item: component, unit, quantity and conversion factor are required. Price cannot be negative.",
				);
				return;
			}
		}

		const request: CreatePurchaseRequest = {
			purchaseDate,
			vendor: (isOtherStore ? newStoreName : storeSelection).trim() || undefined,
			orderReference: orderReference.trim() || undefined,
			notes: notes.trim() || undefined,
			items: items.map((item) => ({
				componentId: item.componentId,
				purchaseUnit: item.purchaseUnit.trim(),
				quantity: Number(item.quantity),
				conversionFactor: Number(item.conversionFactor),
				unitPrice: Number(item.unitPrice),
				notes: item.notes?.trim() || undefined,
			})),
		};

		try {
			await createPurchaseMutation.mutateAsync(request);
			setDialogOpen(false);
		} catch {
			setFormError(
				"Could not save this purchase. Please check the details and try again.",
			);
		}
	};

	const completePurchase = async (id: number) => {
		const confirmed = window.confirm(
			"Complete this purchase? The purchased quantities will be added to component stock.",
		);
		if (!confirmed) return;

		try {
			await completePurchaseMutation.mutateAsync(id);
		} catch {
			window.alert(
				"Could not complete this purchase. Please check the backend response.",
			);
		}
	};

	const saving = createPurchaseMutation.isPending;

	return (
		<Box>
			<Button
				variant="text"
				startIcon={<ArrowBackRoundedIcon />}
				onClick={() => navigate("/inventory")}
				sx={{ mb: 1 }}
			>
				Back to Inventory
			</Button>
			<PageHeader
				title="Purchases"
				subtitle="Record component purchases, costs and unit conversions."
			/>

			<Stack direction="row" justifyContent="flex-end" mb={3}>
				<Button
					variant="contained"
					startIcon={<AddRoundedIcon />}
					onClick={openDialog}
					disabled={
						componentsLoading ||
						componentsError ||
						activeComponents.length === 0
					}
				>
					Record purchase
				</Button>
			</Stack>

			{componentsError ? (
				<Alert severity="error" sx={{ mb: 2 }}>
					Could not load components. Check the backend connection.
				</Alert>
			) : activeComponents.length === 0 && !componentsLoading ? (
				<Alert severity="info" sx={{ mb: 2 }}>
					Add an active component before recording a purchase.
				</Alert>
			) : null}
			{isError && (
				<Alert severity="error" sx={{ mb: 2 }}>
					Could not load purchase records.
				</Alert>
			)}

			<Paper variant="outlined">
				{purchasesLoading ? (
					<Box display="flex" justifyContent="center" py={8}>
						<CircularProgress />
					</Box>
				) : isError ? (
					<Box textAlign="center" py={8} px={2}>
						<Typography variant="h6" fontWeight={650}>
							Unable to load purchases
						</Typography>
						<Typography color="text.secondary" variant="body2" mt={1}>
							Check the backend connection and try again.
						</Typography>
					</Box>
				) : purchases.length === 0 ? (
					<Box textAlign="center" py={8} px={2}>
						<Typography variant="h6" fontWeight={650}>
							No purchases yet
						</Typography>
						<Typography color="text.secondary" variant="body2" mt={1}>
							Your purchase history will appear here.
						</Typography>
					</Box>
				) : (
					<TableContainer>
						<Table>
							<TableHead>
								<TableRow>
									<TableCell>Date</TableCell>
									<TableCell>Store</TableCell>
									<TableCell>Items</TableCell>
									<TableCell>Amount</TableCell>
									<TableCell>Status</TableCell>
									<TableCell align="right">Action</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{[...purchases]
									.sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate))
									.map((purchase) => (
										<TableRow key={purchase.id} hover>
											<TableCell>{purchase.purchaseDate}</TableCell>
											<TableCell>
												<Typography fontWeight={600}>
													{purchase.vendor || "—"}
												</Typography>
												{purchase.orderReference && (
													<Typography variant="caption" color="text.secondary">
														{purchase.orderReference}
													</Typography>
												)}
											</TableCell>
											<TableCell>
												{purchase.items.length}
												<Typography
													variant="caption"
													display="block"
													color="text.secondary"
												>
													{purchase.items
														.slice(0, 2)
														.map((item) => item.componentName)
														.join(", ")}
													{purchase.items.length > 2 ? "…" : ""}
												</Typography>
											</TableCell>
											<TableCell>
												₹
												{Number(purchase.totalAmount).toLocaleString("en-IN", {
													maximumFractionDigits: 2,
												})}
											</TableCell>
											<TableCell>
												<Chip
													size="small"
													label={purchase.status}
													color={
														purchase.status === "COMPLETED"
															? "success"
															: purchase.status === "CANCELLED"
																? "default"
																: "warning"
													}
												/>
											</TableCell>
											<TableCell align="right">
												{purchase.status === "DRAFT" ? (
													<Button
														size="small"
														variant="contained"
														onClick={() => void completePurchase(purchase.id)}
														disabled={completePurchaseMutation.isPending}
													>
														Complete
													</Button>
												) : (
													"—"
												)}
											</TableCell>
										</TableRow>
									))}
							</TableBody>
						</Table>
					</TableContainer>
				)}
			</Paper>

			<Dialog
				open={dialogOpen}
				onClose={() => !saving && setDialogOpen(false)}
				fullWidth
				maxWidth="md"
			>
				<DialogTitle>Record purchase</DialogTitle>
				<DialogContent>
					<Stack spacing={2.5} sx={{ pt: 1 }}>
						{formError && <Alert severity="error">{formError}</Alert>}

						<Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
							<TextField
								label="Purchase date"
								type="date"
								required
								fullWidth
								value={purchaseDate}
								onChange={(event) => setPurchaseDate(event.target.value)}
								slotProps={{ inputLabel: { shrink: true } }}
							/>
							<TextField
								select
								label="Store"
								fullWidth
								value={isOtherStore ? "__other__" : storeSelection}
								onChange={(event) => {
									const value = event.target.value;
									setIsOtherStore(value === "__other__");
									setStoreSelection(value === "__other__" ? "" : value);
									setNewStoreName("");
								}}
							>
								{Array.from(
									new Map(
										stores
										.map((store) => store.trim())
										.filter(Boolean)
										.map((store) => [store.toLocaleLowerCase(), store]),
									).values(),
								)
								.sort((a, b) => a.localeCompare(b))
								.map((store) => (
									<MenuItem key={store} value={store}>
										{store}
									</MenuItem>
								))}
								<MenuItem value="__other__">Other / Add new store</MenuItem>
							</TextField>
							{isOtherStore && (
								<TextField
									label="New store name"
									fullWidth
									required
									autoFocus
									value={newStoreName}
									onChange={(event) => setNewStoreName(event.target.value)}
								/>
							)}
							<TextField
								label="Order reference"
								fullWidth
								value={orderReference}
								onChange={(event) => setOrderReference(event.target.value)}
							/>
						</Stack>

						<Box>
							<Stack
								direction="row"
								justifyContent="space-between"
								alignItems="center"
								mb={1.5}
							>
								<Typography fontWeight={700}>Purchase items</Typography>
								<Button
									size="small"
									startIcon={<AddRoundedIcon />}
									onClick={() =>
										setItems((current) => [
											...current,
											newLine(activeComponents[0]?.id ?? 0),
										])
									}
								>
									Add item
								</Button>
							</Stack>

							<Stack spacing={2}>
								{items.map((item, index) => (
									<Paper key={item.rowId} variant="outlined" sx={{ p: 2 }}>
										<Stack
											direction="row"
											justifyContent="space-between"
											alignItems="center"
											mb={1.5}
										>
											<Typography variant="subtitle2" fontWeight={700}>
												Item {index + 1}
											</Typography>
											<IconButton
												size="small"
												color="error"
												disabled={items.length === 1}
												onClick={() =>
													setItems((current) =>
														current.filter((line) => line.rowId !== item.rowId),
													)
												}
											>
												<DeleteOutlineRoundedIcon fontSize="small" />
											</IconButton>
										</Stack>

										<Stack spacing={1.5}>
											<TextField
												select
												label="Component"
												fullWidth
												value={item.componentId || ""}
												onChange={(event) =>
													updateItem(item.rowId, {
														componentId: Number(event.target.value),
													})
												}
											>
												{activeComponents.map((component) => (
													<MenuItem key={component.id} value={component.id}>
														{component.name} (stock unit: {component.stockUnit})
													</MenuItem>
												))}
											</TextField>

											<Stack
												direction={{ xs: "column", sm: "row" }}
												spacing={1.5}
											>
												<TextField
													label="Purchase quantity"
													type="number"
													fullWidth
													value={item.quantity}
													inputProps={{ min: 0.001, step: "0.001" }}
													onChange={(event) =>
														updateItem(item.rowId, {
															quantity: Number(event.target.value),
														})
													}
												/>
												<TextField
													label="Purchase unit"
													fullWidth
													value={item.purchaseUnit}
													onChange={(event) =>
														updateItem(item.rowId, {
															purchaseUnit: event.target.value,
														})
													}
												/>
												<TextField
													label="Conversion factor"
													type="number"
													fullWidth
													value={item.conversionFactor}
													inputProps={{ min: 0.000001, step: "0.001" }}
													onChange={(event) =>
														updateItem(item.rowId, {
															conversionFactor: Number(event.target.value),
														})
													}
												/>
												<TextField
													label="Unit price (₹)"
													type="number"
													fullWidth
													value={item.unitPrice}
													inputProps={{ min: 0, step: "0.01" }}
													onChange={(event) =>
														updateItem(item.rowId, {
															unitPrice: Number(event.target.value),
														})
													}
												/>
											</Stack>

											<Stack
												direction={{ xs: "column", sm: "row" }}
												justifyContent="space-between"
											>
												<Typography variant="caption" color="text.secondary">
													Stock added:{" "}
													{(
														Number(item.quantity) *
														Number(item.conversionFactor)
													).toLocaleString("en-IN")}{" "}
													stock units
												</Typography>
												<Typography variant="body2" fontWeight={700}>
													Line total: ₹
													{(
														Number(item.quantity) * Number(item.unitPrice)
													).toFixed(2)}
												</Typography>
											</Stack>
										</Stack>
									</Paper>
								))}
							</Stack>
						</Box>

						<TextField
							label="Purchase notes"
							multiline
							minRows={2}
							fullWidth
							value={notes}
							onChange={(event) => setNotes(event.target.value)}
						/>

						<Paper variant="outlined" sx={{ p: 2 }}>
							<Stack direction="row" justifyContent="space-between">
								<Typography color="text.secondary">Purchase total</Typography>
								<Typography variant="h6" fontWeight={750}>
									₹
									{total.toLocaleString("en-IN", {
										minimumFractionDigits: 2,
										maximumFractionDigits: 2,
									})}
								</Typography>
							</Stack>
							<Typography variant="caption" color="text.secondary">
								This creates a draft. Complete it from the purchase list to add
								stock.
							</Typography>
						</Paper>
					</Stack>
				</DialogContent>
				<DialogActions sx={{ px: 3, pb: 2 }}>
					<Button onClick={() => setDialogOpen(false)} disabled={saving}>
						Cancel
					</Button>
					<Button
						variant="contained"
						onClick={() => void savePurchase()}
						disabled={saving}
					>
						{saving ? "Saving..." : "Save draft"}
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default PurchasesPage;
