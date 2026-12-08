import { useState } from "react";
import { InputAdornment, IconButton } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { FormControlInput } from "@components";

function Password(props) {
  const { value, onChange: emitChange, label, placeholder, onKeyDown: emitKeyDown, slotProps } = props;
  const [password, setPassword] = useState(value);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const targetValue = event.target.value;

    setPassword(targetValue);
    emitChange && emitChange(targetValue);
  };

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <FormControlInput
      label={label || "Password"}
      placeholder={placeholder || "Enter password"}
      type={showPassword ? "text" : "password"}
      endAdornment={
        <InputAdornment position="end">
          <IconButton
            onClick={handleTogglePassword}
            edge="end"
          >
            {showPassword ? <VisibilityOff /> : <Visibility />}
          </IconButton>
        </InputAdornment>
      }
      fullWidth
      required={true}
      value={password}
      onKeyDown={emitKeyDown}
      onChange={handleChange}
      slotProps={slotProps}
    />
  );
}

export default Password;
