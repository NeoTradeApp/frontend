import { useSelector } from "react-redux";

import { Chip, Stack, Typography } from "@mui/material";
import {
  Circle as CircleIcon,
  WifiRounded as WifiRoundedIcon,
  WifiOffRounded as WifiOffRoundedIcon,
  SyncRounded as SyncRoundedIcon,
} from "@mui/icons-material";

import { WEB_SOCKET } from "@constants";

import { SignalStrength } from "@components";

function NetworkStatus() {
  const status = useSelector((state) => state.network.socketStatus);
  const latency = useSelector((state) => state.network.latency);

  const SIGNAL_STRENGTH_MAX_BARS = 6;
  const NETWORK_STATUS_CONFIG = {
    [WEB_SOCKET.STATUS.ONLINE]: {
      label: "Online",
      color: "success",
      icon: WifiRoundedIcon,
    },
    [WEB_SOCKET.STATUS.OFFLINE]: {
      label: "Offline",
      color: "error",
      icon: WifiOffRoundedIcon,
    },
    [WEB_SOCKET.STATUS.CONNECTING]: {
      label: "Connecting",
      color: "warning",
      icon: SyncRoundedIcon,
    },
    default: {
      label: "Idle",
      color: "disabled",
      icon: CircleIcon,
    }
  };

  const statusStyle = NETWORK_STATUS_CONFIG[status] || NETWORK_STATUS_CONFIG.default;
  const Icon = statusStyle.icon;

  const getSignalStrength = (percent) => Math.floor((percent * SIGNAL_STRENGTH_MAX_BARS) / 100)
  const LATENCY_THRESHOLDS = {
    EXCELLENT: {
      value: 100,
      color: "success",
      signalStrength: getSignalStrength(100),
    },
    GOOD: {
      value: 200,
      color: "success",
      signalStrength: getSignalStrength(90),
    },
    WARNING: {
      value: 350,
      color: "warning",
      signalStrength: getSignalStrength(50),
    },
    CRITICAL: {
      value: 500,
      color: "error",
      signalStrength: getSignalStrength(30),
    },
  };

  const getLatencyStatus = (latency) => {
    if (latency <= LATENCY_THRESHOLDS.EXCELLENT.value) return LATENCY_THRESHOLDS.EXCELLENT;
    if (latency <= LATENCY_THRESHOLDS.GOOD.value) return LATENCY_THRESHOLDS.GOOD;
    if (latency <= LATENCY_THRESHOLDS.WARNING.value) return LATENCY_THRESHOLDS.WARNING;
    if (latency <= LATENCY_THRESHOLDS.CRITICAL.value) return LATENCY_THRESHOLDS.CRITICAL;
    return LATENCY_THRESHOLDS.CRITICAL;
  };

  const renderSignelStrengh = () => {
    let signalStrength = 0;
    if (!latency || status !== WEB_SOCKET.STATUS.ONLINE) {
      signalStrength = 0;
    } else {
      const latencyStatus = getLatencyStatus(latency);
      signalStrength = latencyStatus.signalStrength;
    }

    return (
      <SignalStrength strength={signalStrength} maxBars={SIGNAL_STRENGTH_MAX_BARS} />
    );
  };

  const renderLatency = () => {
    if (!latency || status !== WEB_SOCKET.STATUS.ONLINE) return "";

    const latencyStatus = getLatencyStatus(latency);

    return (
      <Typography color={latencyStatus.color} variant="caption">
        {`Ping: ${latency.toFixed(0)} ms`}
      </Typography>
    )
  }

  return (
    <Stack direction="column" spacing={0.55} alignItems="left">
      <Chip
        size="small"
        variant="outlined"
        color={statusStyle.color}
        icon={
          status === WEB_SOCKET.STATUS.ONLINE
            ? renderSignelStrengh()
            : (
              <Icon
                sx={{
                  fontSize: "17px !important",
                  ...(status === "connecting" && {
                    animation: "spin 1.2s linear infinite",
                    "@keyframes spin": {
                      "100%": {
                        transform: "rotate(360deg)",
                      },
                    },
                  }),
                }}
              />
            )
        }
        label={statusStyle.label}
        sx={{
          fontWeight: 600,
          borderRadius: 1.5,
          height: 27,
          "& .MuiChip-label": {
            px: 1,
            fontSize: 12,
          },
          padding: "15px 0"
        }}
      />
      <Stack direction="row" alignItems="left" padding={"0 15px"}>
        {renderLatency()}
      </Stack>
    </Stack>
  );
}

export default NetworkStatus;
