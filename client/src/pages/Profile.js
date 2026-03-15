import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';

import {
  Box,
  Typography,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  IconButton,
  InputAdornment,
  CircularProgress
} from "@mui/material";

import {
  Security,
  Visibility,
  VisibilityOff,
  Close
} from "@mui/icons-material";

import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";

const Profile = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [alert, setAlert] = useState({
    open: false,
    message: "",
    severity: "success"
  });

  const [errors, setErrors] = useState({});

  // toggle password visibility
  const togglePassword = (field) => {
    setShowPassword({
      ...showPassword,
      [field]: !showPassword[field]
    });
  };

  // handle input change
  const handleChange = (field, value) => {
    setPasswordData({
      ...passwordData,
      [field]: value
    });
  };

  // form validation
  const validateForm = () => {

    const newErrors = {};

    if (!passwordData.currentPassword)
      newErrors.currentPassword = "Current password required";

    if (!passwordData.newPassword)
      newErrors.newPassword = "New password required";

    if (passwordData.newPassword.length < 8)
      newErrors.newPassword = "Password must be 8 characters";

    if (passwordData.newPassword !== passwordData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // change password request
  const handleChangePassword = async () => {

    if (!validateForm()) return;

    setLoading(true);

    try {

      const res = await api.post("/auth/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword

      });

      setAlert({
        open: true,
        message: res.data.message,
        severity: "success"
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setOpen(false);
      // Delay redirect to show success message
      setTimeout(async () => {
        try {
          // Clear all auth data
          await logout();
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          sessionStorage.clear();

          // Redirect to login
          navigate('/login', { replace: true });
        } catch (error) {
          console.error('Logout error:', error);
          // Force redirect even if logout fails
          window.location.href = '/login';
        }
      }, 2000);

    } catch (err) {
      setAlert({
        open: true,
        message: err.response?.data?.error || "Password change failed",
        severity: "error"
      });
      setLoading(false);
    }
  };

  return (
    <Box>

      <Typography variant="h4" mb={3}>
        Profile
      </Typography>

      <Paper sx={{ p: 3 }}>

        <Typography mb={2}>
          Manage your account security settings.
        </Typography>

        <Button
          variant="contained"
          startIcon={<Security />}
          color="warning"
          onClick={() => setOpen(true)}
        >
          Change Password
        </Button>

      </Paper>

      {/* Change Password Dialog */}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>

        <DialogTitle>

          Change Password

          <IconButton
            sx={{ position: "absolute", right: 10, top: 10 }}
            onClick={() => setOpen(false)}
          >
            <Close />
          </IconButton>

        </DialogTitle>

        <DialogContent>

          {/* Current Password */}

          <TextField
            fullWidth
            label="Current Password"
            margin="normal"
            type={showPassword.current ? "text" : "password"}
            value={passwordData.currentPassword}
            onChange={(e) =>
              handleChange("currentPassword", e.target.value)
            }
            error={!!errors.currentPassword}
            helperText={errors.currentPassword}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => togglePassword("current")}
                  >
                    {showPassword.current ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />

          {/* New Password */}

          <TextField
            fullWidth
            label="New Password"
            margin="normal"
            type={showPassword.new ? "text" : "password"}
            value={passwordData.newPassword}
            onChange={(e) =>
              handleChange("newPassword", e.target.value)
            }
            error={!!errors.newPassword}
            helperText={errors.newPassword}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => togglePassword("new")}
                  >
                    {showPassword.new ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />

          {/* Confirm Password */}

          <TextField
            fullWidth
            label="Confirm Password"
            margin="normal"
            type={showPassword.confirm ? "text" : "password"}
            value={passwordData.confirmPassword}
            onChange={(e) =>
              handleChange("confirmPassword", e.target.value)
            }
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => togglePassword("confirm")}
                  >
                    {showPassword.confirm ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />

        </DialogContent>

        <DialogActions>

          <Button onClick={() => setOpen(false)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            color="warning"
            onClick={handleChangePassword}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <Security />}
          >
            Change Password
          </Button>

        </DialogActions>

      </Dialog>

      {/* Notification */}

      <Snackbar
        open={alert.open}
        autoHideDuration={4000}
        onClose={() => setAlert({ ...alert, open: false })}
      >
        <Alert severity={alert.severity} variant="filled">
          {alert.message}
        </Alert>
      </Snackbar>

    </Box>
  );
};

export default Profile;