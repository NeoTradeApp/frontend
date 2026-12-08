import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardHeader,
  CardContent,
  FormHelperText,
  FormControl,
  Button,
} from "@mui/material";
import { Fingerprint } from "@mui/icons-material";
import LoadingButton from "@mui/lab/LoadingButton";
import { MuiTelInput } from "mui-tel-input";
import Password from "./components/Password";
import { FormControlInput } from "@components";

function Login(props) {
  const {
    mobileNumber = "",
    ucc = "",
    onChange: emitChange,
    onSubmit: emitSubmit,
  } = props;

  const navigate = useNavigate();

  const [formData, setFormData] = useState({ mobileNumber, ucc });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [helperText, setHelperText] = useState("");

  const enableSubmit = formData.mobileNumber && formData.ucc && formData.totp;

  const handleChange = (data) => {
    const newData = { ...formData, ...data };

    setFormData(newData);
    emitChange && emitChange(newData);
  };

  const handleSubmit = () => {
    setIsLoading(true);

    if (emitSubmit) {
      emitSubmit(formData)
        .then((message) => {
          setHelperText(message);
          setIsLoading(false);
          setError(false);
        })
        .catch((error) => {
          setHelperText(error);
          setIsLoading(false);
          setError(true);
        });
    }
  };

  const submitOnEnterKey = (e) => e.key === "Enter" && handleSubmit()

  const parseMobileNumber = (mobileString) =>
    mobileString.replace(/[^\d\+]/g, "");

  return (
    <Card variant="blank" sx={{ m: 3, p: 2 }}>
      <CardHeader title="Login" />

      <CardContent>
        <FormControl>
          <MuiTelInput
            label="Mobile number"
            id="mobileNumber"
            name="mobileNumber"
            placeholder="+91xxxxxxxxxx"
            required={true}
            defaultCountry="IN"
            value={formData.mobileNumber}
            onKeyDown={submitOnEnterKey}
            onChange={(value) =>
              handleChange({
                mobileNumber: parseMobileNumber(value),
              })
            }
          />
        </FormControl>
      </CardContent>

      <CardContent>
        <FormControlInput
          label="Unique Client Code"
          id="ucc"
          name="ucc"
          placeholder="Enter client code"
          type={"text"}
          fullWidth
          required={true}
          value={formData.ucc}
          onKeyDown={submitOnEnterKey}
          onChange={(event) => handleChange({ ucc: event.target.value })}
        />
      </CardContent>

      <CardContent>
        <Password
          label={"TOTP"}
          placeholder={"Enter time based one time password"}
          value={formData.totp}
          onKeyDown={submitOnEnterKey}
          onChange={(value) => handleChange({ totp: value })}
          slotProps={{
            input: {
              inputMode: 'numeric',
              pattern: '[0-9]*',
            },
          }}
        />
      </CardContent>

      <CardContent>
        <FormHelperText error={error}>{helperText}</FormHelperText>
      </CardContent>

      <CardContent>
        <LoadingButton
          variant="contained"
          startIcon={<Fingerprint />}
          loading={isLoading}
          loadingPosition="start"
          onClick={handleSubmit}
          disabled={!enableSubmit}
          fullWidth
        >
          Login
        </LoadingButton>
      </CardContent>

      <Button onClick={() => navigate(-1)}> Back </Button>
    </Card>
  );
}

export default Login;
