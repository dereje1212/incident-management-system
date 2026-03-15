
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  IconButton,
  InputAdornment,
  CircularProgress,
  Fade,
  Zoom,
  Grow,
  Slide
} from "@mui/material";

import {
  Visibility,
  VisibilityOff,
  PersonOutline,
  LockOutlined,
  ArrowForward
} from "@mui/icons-material";

import { styled } from "@mui/material/styles";
import { useAuth } from "../contexts/AuthContext";



// Animated components
const AnimatedPaper = styled(Paper)(({ theme }) => ({
  transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 15px 30px rgba(0,0,0,0.1)',
  },
}));

const FloatingLogo = styled(Box)(({ theme }) => ({
  animation: 'float 3s ease-in-out infinite',
  '@keyframes float': {
    '0%': { transform: 'translateY(0px)' },
    '50%': { transform: 'translateY(-8px)' },
    '100%': { transform: 'translateY(0px)' },
  }
}));

const PulsingButton = styled(Button)(({ theme }) => ({
  position: 'relative',
  overflow: 'hidden',
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 0,
    height: 0,
    borderRadius: '50%',
    backgroundColor: 'rgba(255,255,255,0.3)',
    transform: 'translate(-50%, -50%)',
    transition: 'width 0.6s, height 0.6s',
  },
  '&:hover::after': {
    width: '300px',
    height: '300px',
  },
  '&:active': {
    transform: 'scale(0.95)',
  }
}));

const Login = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [fieldFocus, setFieldFocus] = useState(null);
  const [cardHover, setCardHover] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const savedUsername = localStorage.getItem("rememberedUsername");
    if (savedUsername) {
      setFormData(prev => ({ ...prev, username: savedUsername }));
      setRememberMe(true);
    }
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.username || !formData.password) {
      setError("Please enter username and password");
      return;
    }

    try {
      setLoading(true);

      if (rememberMe) {
        localStorage.setItem("rememberedUsername", formData.username.trim());
      } else {
        localStorage.removeItem("rememberedUsername");
      }

      const result = await login(
        formData.username.trim(),
        formData.password.trim()
      );

      if (result?.success) {
        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      } else {
        setError(result?.error || "Invalid username or password");
        setLoading(false);
      }
    } catch (err) {
      setError("Connection error. Please try again.");
      setLoading(false);
    }
  };

  // Splash screen with animations
  if (loading && !error) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: '#ffffff',
        }}
      >
        <Fade in timeout={1000}>
          <Box sx={{ textAlign: "center" }}>
            <Zoom in timeout={500}>
              <FloatingLogo>
                <Box
                  component="img"
                  src="/assets/image.jpeg"
                  alt="Logo"
                  sx={{
                    width: 100,
                    height: 100,
                    objectFit: 'contain',
                    mb: 3,
                  }}
                  onError={() => setLogoError(true)}
                />
              </FloatingLogo>
            </Zoom>

            <Grow in timeout={1000}>
              <CircularProgress size={40} sx={{ color: '#1976d2', mb: 2 }} />
            </Grow>

            <Slide direction="up" in timeout={800}>
              <Typography variant="h6" sx={{ mt: 2, color: '#333' }}>
                Welcome back!
              </Typography>
            </Slide>
          </Box>
        </Fade>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: '#ffffff',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Animated background circles */}
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          '&::before': {
            content: '""',
            position: 'absolute',
            width: '150%',
            height: '150%',
            background: 'radial-gradient(circle, rgba(25,118,210,0.03) 0%, transparent 60%)',
            animation: 'rotate 30s linear infinite',
            top: '-25%',
            left: '-25%',
          },
          '@keyframes rotate': {
            '0%': { transform: 'rotate(0deg)' },
            '100%': { transform: 'rotate(360deg)' },
          }
        }}
      />

      <Container maxWidth="xs">
        <Fade in timeout={1000}>
          <AnimatedPaper
            sx={{
              p: 3,
              borderRadius: 3,
              backgroundColor: '#ffffff',
              boxShadow: cardHover ? '0 20px 40px rgba(0,0,0,0.1)' : '0 10px 30px rgba(0,0,0,0.05)',
              border: '1px solid #f0f0f0',
              transition: 'all 0.3s ease',
            }}
            elevation={0}
            onMouseEnter={() => setCardHover(true)}
            onMouseLeave={() => setCardHover(false)}
          >
            {/* Floating Logo */}
            <FloatingLogo sx={{ textAlign: 'center', mb: 2 }}>
              <Zoom in timeout={800}>
                {!logoError ? (
                  <Box
                    component="img"
                    src="/assets/image.jpeg"
                    alt="Logo"
                    sx={{
                      width: 70,
                      height: 70,
                      objectFit: 'contain',
                      transition: 'transform 0.3s',
                      '&:hover': {
                        transform: 'scale(1.1) rotate(5deg)',
                      }
                    }}
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <Box
                    sx={{
                      width: 70,
                      height: 70,
                      mx: 'auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: '#1976d2',
                      color: 'white',
                      borderRadius: 2,
                      fontSize: 24,
                      fontWeight: 'bold',
                      transition: 'transform 0.3s',
                      '&:hover': {
                        transform: 'scale(1.1) rotate(5deg)',
                      }
                    }}
                  >
                    IMS
                  </Box>
                )}
              </Zoom>
            </FloatingLogo>

            <Slide direction="down" in timeout={600}>
              <Typography
                variant="h5"
                align="center"
                gutterBottom
                sx={{
                  fontWeight: 600,
                  color: '#333',
                  transition: 'letter-spacing 0.3s',
                  '&:hover': {
                    letterSpacing: '2px',
                  }
                }}
              >
                INCIDENT MANAGEMENT SYSTEM
              </Typography>
            </Slide>

            <Slide direction="up" in timeout={800}>
              <Typography
                variant="body2"
                align="center"
                sx={{
                  color: '#666',
                  mb: 2,
                  transition: 'color 0.3s',
                  '&:hover': {
                    color: '#1976d2',
                  }
                }}
              >
                Sign in to continue to IMS
              </Typography>
            </Slide>

            {/* Error Alert with shake animation */}
            {error && (
              <Fade in timeout={300}>
                <Alert
                  severity="error"
                  sx={{
                    mb: 2,
                    py: 0,
                    animation: 'shake 0.5s',
                    '@keyframes shake': {
                      '0%, 100%': { transform: 'translateX(0)' },
                      '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-2px)' },
                      '20%, 40%, 60%, 80%': { transform: 'translateX(2px)' },
                    }
                  }}
                  onClose={() => setError("")}
                >
                  {error}
                </Alert>
              </Fade>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              {/* Username Field with focus animation */}
              <Grow in timeout={900}>
                <TextField
                  fullWidth
                  size="small"
                  label="Username"
                  name="username"
                  variant="outlined"
                  margin="dense"
                  value={formData.username}
                  onChange={handleChange}
                  onFocus={() => setFieldFocus('username')}
                  onBlur={() => setFieldFocus(null)}
                  disabled={loading}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutline
                          fontSize="small"
                          sx={{
                            color: fieldFocus === 'username' ? '#1976d2' : '#757575',
                            transition: 'color 0.3s, transform 0.3s',
                            transform: fieldFocus === 'username' ? 'scale(1.1)' : 'scale(1)',
                          }}
                        />
                      </InputAdornment>
                    )
                  }}
                  sx={{
                    transition: 'transform 0.3s',
                    transform: fieldFocus === 'username' ? 'scale(1.02)' : 'scale(1)',
                    '& .MuiOutlinedInput-root': {
                      transition: 'all 0.3s',
                      '&:hover': {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#1976d2',
                          borderWidth: '2px',
                        }
                      }
                    }
                  }}
                />
              </Grow>

              {/* Password Field with focus animation */}
              <Grow in timeout={1100}>
                <TextField
                  fullWidth
                  size="small"
                  label="Password"
                  name="password"
                  variant="outlined"
                  margin="dense"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFieldFocus('password')}
                  onBlur={() => setFieldFocus(null)}
                  disabled={loading}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlined
                          fontSize="small"
                          sx={{
                            color: fieldFocus === 'password' ? '#1976d2' : '#757575',
                            transition: 'color 0.3s, transform 0.3s',
                            transform: fieldFocus === 'password' ? 'scale(1.1)' : 'scale(1)',
                          }}
                        />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          sx={{
                            transition: 'transform 0.2s',
                            '&:hover': {
                              transform: 'scale(1.1)',
                            }
                          }}
                        >
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                  sx={{
                    transition: 'transform 0.3s',
                    transform: fieldFocus === 'password' ? 'scale(1.02)' : 'scale(1)',
                    '& .MuiOutlinedInput-root': {
                      transition: 'all 0.3s',
                      '&:hover': {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#1976d2',
                          borderWidth: '2px',
                        }
                      }
                    }
                  }}
                />
              </Grow>

              {/* Remember Me with slide animation */}
              <Slide direction="right" in timeout={1300}>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, mb: 1 }}>
                  <input
                    type="checkbox"
                    id="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={{
                      width: 16,
                      height: 16,
                      cursor: 'pointer',
                      accentColor: '#1976d2',
                      transition: 'transform 0.2s',
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      ml: 1,
                      cursor: 'pointer',
                      color: '#666',
                      transition: 'color 0.2s',
                      '&:hover': {
                        color: '#1976d2',
                      }
                    }}
                    onClick={() => setRememberMe(!rememberMe)}
                  >
                    Remember me
                  </Typography>
                </Box>
              </Slide>

              {/* Animated Button */}
              <Grow in timeout={1500}>
                <PulsingButton
                  fullWidth
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  endIcon={<ArrowForward sx={{ transition: 'transform 0.3s' }} />}
                  sx={{
                    mt: 1,
                    py: 1,
                    backgroundColor: '#1976d2',
                    textTransform: 'none',
                    boxShadow: 'none',
                    transition: 'all 0.3s',
                    '&:hover': {
                      backgroundColor: '#1565c0',
                      boxShadow: '0 5px 15px rgba(25,118,210,0.3)',
                      '& .MuiSvgIcon-root': {
                        transform: 'translateX(5px)',
                      }
                    }
                  }}
                >
                  {loading ? <CircularProgress size={20} sx={{ color: 'white' }} /> : "Sign In"}
                </PulsingButton>
              </Grow>

              {/* Version with pulse animation */}
              <Slide direction="up" in timeout={1700}>
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#999',
                      animation: 'pulse 2s infinite',
                      '@keyframes pulse': {
                        '0%': { opacity: 0.6 },
                        '50%': { opacity: 1 },
                        '100%': { opacity: 0.6 },
                      }
                    }}
                  >
                    © 2026 MIG Company. All rights reserved.
                  </Typography>
                </Box>
              </Slide>
            </Box>
          </AnimatedPaper>
        </Fade>
      </Container>
    </Box>
  );
};

export default Login;