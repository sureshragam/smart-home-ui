import { useEffect, useState } from "react";

import { Alert, Box, Button, Chip, Stack, Typography } from "@mui/material";

import type { DeviceResponse } from "../../types/api/device";

interface Props {
	device: DeviceResponse;
}

type CameraStatus = "CONNECTING" | "LIVE" | "OFFLINE";

export default function CameraStream({ device }: Readonly<Props>) {
	const [status, setStatus] = useState<CameraStatus>("CONNECTING");
	const [refreshKey, setRefreshKey] = useState(0);

	useEffect(() => {
		if (status !== "CONNECTING") return;

		const timeout = window.setTimeout(() => {
			setStatus((current) => (current === "CONNECTING" ? "OFFLINE" : current));
		}, 10000);

		return () => window.clearTimeout(timeout);
	}, [refreshKey, status]);

	if (!device.ipAddress) {
		return (
			<Alert severity="warning">Device has not reported its IP address.</Alert>
		);
	}

	const streamUrl = `http://${device.ipAddress}:81/stream?refresh=${refreshKey}`;

	const handleRefresh = () => {
		setStatus("CONNECTING");
		setRefreshKey((previous) => previous + 1);
	};

	return (
		<Box>
			<Stack
				direction="row"
				justifyContent="space-between"
				alignItems="center"
				mb={2}
			>
				<Typography variant="h6">Live Camera</Typography>

				<Stack direction="row" spacing={1} alignItems="center">
					<Chip
						size="small"
						label={status}
						color={
							status === "LIVE"
								? "success"
								: status === "OFFLINE"
									? "error"
									: "warning"
						}
					/>

					<Button
						size="small"
						variant="outlined"
						onClick={handleRefresh}
						disabled={status === "CONNECTING"}
					>
						Refresh
					</Button>
				</Stack>
			</Stack>

			<Box
				component="img"
				key={refreshKey}
				src={streamUrl}
				alt="Bedroom Camera Live Stream"
				onLoad={() => setStatus("LIVE")}
				onError={() => setStatus("OFFLINE")}
				sx={{
					width: "100%",
					aspectRatio: "16 / 9",
					objectFit: "contain",
					backgroundColor: "#000",
					borderRadius: 2,
					display: "block",
				}}
			/>

			{status === "CONNECTING" && (
				<Alert severity="info" sx={{ mt: 1 }}>
					Connecting to camera...
				</Alert>
			)}

			{status === "OFFLINE" && (
				<Alert severity="error" sx={{ mt: 1 }}>
					Unable to load camera stream. Check the camera connection and try
					refreshing.
				</Alert>
			)}
		</Box>
	);
}
