import { useState } from "react";

import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";

import {
  PushPin as PushPinIcon,
  PushPinOutlined as PushPinOutlinedIcon,
  MoreVert as MoreVertIcon,
} from "@mui/icons-material";

export default function StrategyOptions({ isPinned = false, onPin }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleOpen = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handlePinClick = () => {
    handleClose();
    onPin?.();
  };

  return (
    <>
      <IconButton
        type="button"
        size="small"
        aria-label="More options"
        aria-controls={open ? "more-options-menu" : undefined}
        aria-expanded={open || undefined}
        aria-haspopup="menu"
        onClick={handleOpen}
        sx={{
          width: 32,
          height: 32,
          minWidth: 32,
          flex: "0 0 32px",
          padding: 0.5,
        }}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>

      <Menu
        id="more-options-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            elevation: 4,
          },
        }}
      >
        <MenuItem onClick={() => handlePinClick()}>
          <ListItemIcon>
            {isPinned ? (
              <PushPinIcon fontSize="small" />
            ) : (
              <PushPinOutlinedIcon fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText>{isPinned ? "Unpin" : "Pin"}</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
