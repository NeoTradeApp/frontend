
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import { Chip, Stack, Typography } from "@mui/material";
import {
  Circle as CircleIcon,
  WifiRounded as WifiRoundedIcon,
  WifiOffRounded as WifiOffRoundedIcon,
  SyncRounded as SyncRoundedIcon,
} from "@mui/icons-material";

import { WEB_SOCKET } from "@constants";

function NetworkStatus() {
  const status = useSelector((state) => state.network.socketStatus);
  const latency = useSelector((state) => state.network.latency);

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

  const renderLatency = () => {
    if (!latency || status !== WEB_SOCKET.STATUS.ONLINE) return "";

    const LATENCY_THRESHOLDS = {
      EXCELLENT: {
        value: 100,
        color: "success",
      },
      GOOD: {
        value: 200,
        color: "success",
      },
      WARNING: {
        value: 350,
        color: "warning",
      },
      CRITICAL: {
        value: 500,
        color: "error",
      },
    }

    function getLatencyStatus(latency) {
      if (latency <= LATENCY_THRESHOLDS.EXCELLENT.value) return LATENCY_THRESHOLDS.EXCELLENT;
      if (latency <= LATENCY_THRESHOLDS.GOOD.value) return LATENCY_THRESHOLDS.GOOD;
      if (latency <= LATENCY_THRESHOLDS.WARNING.value) return LATENCY_THRESHOLDS.WARNING;
      if (latency <= LATENCY_THRESHOLDS.CRITICAL.value) return LATENCY_THRESHOLDS.CRITICAL;
      return LATENCY_THRESHOLDS.CRITICAL;
    }

    const latencyStatus = getLatencyStatus(latency);

    return (
      <Typography color={latencyStatus.color} variant="caption">
        {`Latency: ${latency.toFixed(2)} ms`}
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
        }}
      />
      {renderLatency()}
    </Stack>
  );
}

export default NetworkStatus;
