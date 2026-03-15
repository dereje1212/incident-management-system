import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';

// MUI Core Components
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Select,
  MenuItem,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  IconButton,
  TablePagination,
  Chip,
  Avatar,
  InputAdornment,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  FormHelperText,
  Tooltip,
  Zoom,
  Fade,
  Slide,
  useTheme,
  Badge,
  LinearProgress,
  Divider,
} from '@mui/material';

// MUI Icons
import {
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Security as SecurityIcon,
  Business as BusinessIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as ManagerIcon,
  Person as UserIcon,
  Close as CloseIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  VisibilityOff as VisibilityOffIcon,
  MoreVert as MoreVertIcon,
  CloudSync as SyncIcon,
  Draw as DrawIcon,
  AssignmentInd as AssignmentIndIcon,
  Info as InfoIcon
} from '@mui/icons-material';

// MUI Styled
import { styled, alpha } from '@mui/material/styles';
import SignatureCanvas from 'react-signature-canvas';
import api from '../services/api';

// Styled Components
const StyledPaper = styled(Paper)(({ theme }) => ({
  borderRadius: theme.spacing(2),
  boxShadow: `0 8px 32px ${alpha(theme.palette.common.black, 0.08)}`,
  overflow: 'hidden',
  transition: 'all 0.3s ease-in-out',
  '&:hover': {
    boxShadow: `0 12px 48px ${alpha(theme.palette.common.black, 0.12)}`,
  }
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  transition: 'background-color 0.2s ease',
  cursor: 'pointer',
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.04),
  },
  '&:last-child td, &:last-child th': {
    border: 0,
  }
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  padding: theme.spacing(1.5, 2),
  fontWeight: 500,
}));

const RoleChip = styled(Chip)(({ theme, role }) => {
  const colors = {
    admin: { bg: alpha(theme.palette?.error?.main || '#f44336', 0.1), color: theme.palette?.error?.main || '#f44336', border: theme.palette?.error?.main || '#f44336' },
    manager: { bg: alpha(theme.palette?.warning?.main || '#ff9800', 0.1), color: theme.palette?.warning?.main || '#ff9800', border: theme.palette?.warning?.main || '#ff9800' },
    user: { bg: alpha(theme.palette?.success?.main || '#4caf50', 0.1), color: theme.palette?.success?.main || '#4caf50', border: theme.palette?.success?.main || '#4caf50' },
    default: { bg: alpha(theme.palette?.grey?.[500] || '#9e9e9e', 0.1), color: theme.palette?.text?.secondary || '#757575', border: theme.palette?.grey?.[400] || '#bdbdbd' }
  };

  const roleColor = colors[role?.toLowerCase()] || colors.default;

  return {
    backgroundColor: roleColor.bg,
    color: roleColor.color,
    borderColor: roleColor.border,
    fontWeight: 600,
    '& .MuiChip-icon': {
      color: roleColor.color,
    },
    '& .MuiChip-label': {
      fontWeight: 600,
    }
  };
});

const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: theme.spacing(2),
    background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.paper, 0.98)} 100%)`,
    backdropFilter: 'blur(10px)',
    boxShadow: `0 20px 60px ${alpha(theme.palette.common.black, 0.2)}`,
  }
}));

const SignaturePad = styled(Box)(({ theme }) => ({
  border: `2px dashed ${alpha(theme.palette.divider, 0.5)}`,
  borderRadius: theme.spacing(2),
  padding: theme.spacing(2),
  backgroundColor: alpha(theme.palette.background.paper, 0.6),
  transition: 'all 0.2s ease',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.02),
  },
  position: 'relative',
  minHeight: 200
}));

const ActionButtonsContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  '& .MuiIconButton-root': {
    padding: theme.spacing(0.75),
    transition: 'all 0.2s ease',
  }
}));

const UserManagement = () => {
  const theme = useTheme();

  // State Management
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterOrg, setFilterOrg] = useState('all');

  // Signature ref and state
  const [signatureError, setSignatureError] = useState('');
  const signatureRef = useRef();
  const [signatureModified, setSignatureModified] = useState(false);

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialogs
  const [openAddUser, setOpenAddUser] = useState(false);
  const [openEditUser, setOpenEditUser] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editMode, setEditMode] = useState(false);

  // Notifications
  const [alert, setAlert] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // Get signature data
  const getSignatureData = () => {
    if (signatureRef.current && !signatureRef.current.isEmpty()) {
      return signatureRef.current.toDataURL('image/png').split(',')[1]; // Remove data URL prefix
    }
    return null;
  };

  // Update signature when drawing
  const updateSignature = () => {
    if (signatureRef.current && !signatureRef.current.isEmpty()) {
      setSignatureError('');
      setSignatureModified(true);
    }
  };

  // Clear signature (separate function)
  const clearSignature = () => {
    if (signatureRef.current) {
      signatureRef.current.clear();
      setSignatureModified(true);
      // Optional: Show a visual indication that signature was cleared
      console.log('Signature cleared');
    }
  };

  // New User Form
  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    role: '',
    organization: '',
    signature: null,
  });



  const [formErrors, setFormErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  // Stats
  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter(u => u.active !== false).length,
    admins: users.filter(u => u.role?.name?.toLowerCase() === 'admin').length,
    managers: users.filter(u => u.role?.name?.toLowerCase() === 'manager').length,
  }), [users]);

  // Notifications
  const showAlert = useCallback((message, severity = 'success') => {
    setAlert({
      open: true,
      message,
      severity
    });
  }, []);

  // Fetch Data
  const fetchData = useCallback(async (showSync = false) => {
    if (showSync) setSyncing(true);
    try {
      const [usersRes, rolesRes, orgsRes] = await Promise.all([
        api.get('/users'),
        api.get('/roles'),
        api.get('/lookups/organizations')
      ]);

      setUsers(usersRes.data?.users || usersRes.data?.data || []);

      const rolesData = rolesRes.data?.roles || rolesRes.data?.data || rolesRes.data || [];
      setRoles(Array.isArray(rolesData) ? rolesData : []);

      const orgsData = orgsRes.data?.organizations || orgsRes.data?.data || orgsRes.data || [];
      setOrganizations(Array.isArray(orgsData) ? orgsData : []);

      if (showSync) {
        showAlert('Data synchronized successfully');
      }
    } catch (err) {
      showAlert('Error loading data', 'error');
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Form Validation
  const validateForm = useCallback((isEdit = false) => {
    const errors = {};

    if (!newUser.username?.trim()) {
      errors.username = 'Username is required';
    } else if (newUser.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

    // Password validation only for new users or if password field is filled in edit mode
    if (!isEdit) {
      if (!newUser.password) {
        errors.password = 'Password is required';
      } else if (newUser.password.length < 6) {
        errors.password = 'Password must be at least 8 characters';
      } else if (!/(?=.*[A-Z])(?=.*[0-9])/.test(newUser.password)) {
        errors.password = 'Password must contain at least one uppercase letter and one number';
      }

      if (newUser.password !== newUser.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
    } else {
      // In edit mode, only validate password if it's being changed
      if (newUser.password && newUser.password.length > 0) {
        if (newUser.password.length < 6) {
          errors.password = 'Password must be at least 8 characters';
        } else if (!/(?=.*[A-Z])(?=.*[0-9])/.test(newUser.password)) {
          errors.password = 'Password must contain at least one uppercase letter and one number';
        }

        if (newUser.password !== newUser.confirmPassword) {
          errors.confirmPassword = 'Passwords do not match';
        }
      }
    }

    if (!newUser.firstName?.trim()) {
      errors.firstName = 'First name is required';
    }

    if (!newUser.email?.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUser.email)) {
      errors.email = 'Invalid email format';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [newUser]);

  // Reset form
  const resetForm = () => {
    setNewUser({
      firstName: '',
      lastName: '',
      username: '',
      password: '',
      confirmPassword: '',
      email: '',
      role: '',
      organization: '',
      signature: null,
    });
    setFormErrors({});
    setShowPassword(false);
    setSignatureError('');
    setSignatureModified(false);
    if (signatureRef.current) {
      signatureRef.current.clear();
    }
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setNewUser({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      username: user.username || '',
      password: '',
      confirmPassword: '',
      email: user.email || '',
      role: user.role?._id || user.role || '',
      organization: user.organization?._id || user.organization || '',
      signature: user.signature || null,
    });

    // Reset signature modified flag when loading a user
    setSignatureModified(false);

    setTimeout(() => {
      if (signatureRef.current) {
        // Always clear first
        signatureRef.current.clear();

        // Load signature if exists
        if (user.signature) {
          try {
            signatureRef.current.fromDataURL(`data:image/png;base64,${user.signature}`);
            console.log('✅ Signature loaded successfully');
          } catch (err) {
            console.error('❌ Error loading signature:', err);
          }
        }
      }
    }, 100);

    setEditMode(true);
    setOpenEditUser(true);
  };

  // Add User
  const handleAddUser = async () => {
    if (!validateForm(false)) {
      showAlert('Please fix the form errors', 'warning');
      return;
    }

    try {
      // Get signature data
      const signatureData = getSignatureData();

      // Remove confirmPassword from the data
      const { confirmPassword, ...userData } = newUser;
      delete userData.signature;
      // Add signature if exists
      if (signatureData) {
        userData.signature = signatureData;
      }

      console.log('Sending user data:', userData);
      const response = await api.post('/users', userData);

      console.log('Success response:', response.data);
      showAlert('User created successfully', 'success');

      // Reset form and close dialog
      setOpenAddUser(false);
      resetForm();
      fetchData(true);

    } catch (err) {
      console.error('Error response:', err.response?.data);
      showAlert(err.response?.data?.error || 'Failed to create user', 'error');
    }
  };

  /// Update User - FIXED LOGIC
  const handleUpdateUser = async () => {
    if (!validateForm(true)) {
      showAlert('Please fix the form errors', 'warning');
      return;
    }

    try {
      // Get signature data if changed
      const signatureData = getSignatureData();

      // Remove confirmPassword from the data
      const { confirmPassword, ...userData } = newUser;

      // Only include password if it was changed
      if (!userData.password) {
        delete userData.password;
      }

      // IMPORTANT: Handle signature correctly
      // Remove the signature from userData first (to clean up null from state)
      delete userData.signature;

      // CASE 1: User drew a new signature (canvas has data)
      if (signatureData) {
        userData.signature = signatureData;
        console.log('✅ Using NEW signature from canvas');
      }
      // CASE 2: User cleared the signature (canvas empty, but they modified it)
      else if (signatureModified) {
        // User intentionally cleared the signature - DON'T send any signature
        console.log('🗑️ Signature cleared - removing from user');
        // Do nothing - signature field will be omitted
      }
      // CASE 3: User didn't touch signature at all, and user has existing signature
      else if (selectedUser?.signature) {
        userData.signature = selectedUser.signature;
        console.log('🔄 Keeping EXISTING signature from database');
      }
      // CASE 4: No signature at all - don't include field

      console.log('Updating user:', selectedUser._id, {
        ...userData,
        signature: userData.signature ? '[PRESENT]' : 'NOT INCLUDED'
      });

      const response = await api.put(`/users/${selectedUser._id}`, userData);

      console.log('Success response:', response.data);
      showAlert('User updated successfully', 'success');

      // Reset form and close dialog
      setOpenEditUser(false);
      resetForm();
      setSelectedUser(null);
      setEditMode(false);
      fetchData(true);

    } catch (err) {
      console.error('Error response:', err.response?.data);
      showAlert(err.response?.data?.error || 'Failed to update user', 'error');
    }
  };
  // Delete User
  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;

    try {
      await api.delete(`/users/${selectedUser._id}`);
      setUsers(prev => prev.filter(u => u._id !== selectedUser._id));
      showAlert('User deleted successfully', 'success');
      setOpenDeleteDialog(false);
      setSelectedUser(null);
    } catch (err) {
      showAlert(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  // Role Update
  const handleRoleChange = async (userId, roleId) => {
    try {
      await api.put(`/users/${userId}/role`, { role: roleId });
      await fetchData(true);
      showAlert('Role updated successfully', 'success');
    } catch (err) {
      showAlert('Role update failed', 'error');
    }
  };

  // Organization Update
  const handleOrganizationChange = async (userId, orgId) => {
    try {
      await api.put(`/users/${userId}`, {
        organization: orgId
      });

      await fetchData(true);
      showAlert('Organization updated successfully', 'success');

    } catch (err) {
      showAlert('Organization update failed', 'error');
    }
  };

  // Filter users
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = `${user.firstName} ${user.lastName} ${user.email} ${user.username}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesRole = filterRole === 'all' || user.role?._id === filterRole;
      const matchesOrg = filterOrg === 'all' || user.organization?._id === filterOrg;

      return matchesSearch && matchesRole && matchesOrg;
    });
  }, [users, search, filterRole, filterOrg]);

  // Pagination
  const paginatedUsers = useMemo(() => {
    return filteredUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredUsers, page, rowsPerPage]);

  // Get role icon
  const getRoleIcon = (roleName) => {
    switch (roleName?.toLowerCase()) {
      case 'admin': return <AdminIcon fontSize="small" />;
      case 'manager': return <ManagerIcon fontSize="small" />;
      default: return <UserIcon fontSize="small" />;
    }
  };

  // Get user initials
  const getUserInitials = (user) => {
    return `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
  };

  if (loading) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '80vh',
        flexDirection: 'column',
        gap: 3
      }}>
        <CircularProgress size={70} thickness={4} />
        <Typography variant="h6" color="textSecondary">
          Loading user management...
        </Typography>
        <LinearProgress sx={{ width: 200, borderRadius: 5 }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Header Section */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 4,
        flexWrap: 'wrap',
        gap: 2
      }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            User Management
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Manage users, roles, and permissions across your organization
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Tooltip title="Synchronize data" arrow TransitionComponent={Zoom}>
            <IconButton
              onClick={() => fetchData(true)}
              disabled={syncing}
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) },
                width: 48,
                height: 48
              }}
            >
              <SyncIcon className={syncing ? 'spin' : ''} />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              resetForm();
              setEditMode(false);
              setOpenAddUser(true);
            }}
            sx={{
              borderRadius: 2,
              px: 4,
              py: 1.5,
              boxShadow: theme.shadows[8],
              background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.primary.light} 90%)`,
            }}
          >
            Add New User
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Fade in timeout={500}>
            <Card sx={{
              borderRadius: 3,
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
              backdropFilter: 'blur(10px)',
              border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      Total Users
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>
                      {stats.total}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.2), width: 56, height: 56 }}>
                    <PersonIcon color="primary" />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Fade>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Fade in timeout={700}>
            <Card sx={{
              borderRadius: 3,
              background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)} 0%, ${alpha(theme.palette.success.main, 0.05)} 100%)`,
              border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      Active Users
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>
                      {stats.active}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.2), width: 56, height: 56 }}>
                    <CheckCircleIcon color="success" />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Fade>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Fade in timeout={900}>
            <Card sx={{
              borderRadius: 3,
              background: `linear-gradient(135deg, ${alpha(theme.palette.error.main, 0.1)} 0%, ${alpha(theme.palette.error.main, 0.05)} 100%)`,
              border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      Administrators
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>
                      {stats.admins}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.error.main, 0.2), width: 56, height: 56 }}>
                    <AdminIcon color="error" />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Fade>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Fade in timeout={1100}>
            <Card sx={{
              borderRadius: 3,
              background: `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.1)} 0%, ${alpha(theme.palette.warning.main, 0.05)} 100%)`,
              border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
            }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                      Managers
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 700 }}>
                      {stats.managers}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.2), width: 56, height: 56 }}>
                    <ManagerIcon color="warning" />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Fade>
        </Grid>
      </Grid>

      {/* Filters Section */}
      <StyledPaper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <TextField
              fullWidth
              placeholder="Search users by name, email, or username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: search && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearch('')}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
                sx: { borderRadius: 2 }
              }}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <FormControl fullWidth variant="outlined" size="medium">
              <InputLabel>Filter by Role</InputLabel>
              <Select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                label="Filter by Role"
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">All Roles</MenuItem>
                {roles.map(role => (
                  <MenuItem key={role._id} value={role._id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getRoleIcon(role.name)}
                      {role.name}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={3}>
            <FormControl fullWidth variant="outlined" size="medium">
              <InputLabel>Filter by Organization</InputLabel>
              <Select
                value={filterOrg}
                onChange={(e) => setFilterOrg(e.target.value)}
                label="Filter by Organization"
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">All Organizations</MenuItem>
                {organizations.map(org => (
                  <MenuItem key={org._id} value={org._id}>
                    {org.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={1}>
            <Badge badgeContent={filteredUsers.length} color="primary" max={999}>
              <Chip
                icon={<FilterIcon />}
                label="Results"
                variant="outlined"
                sx={{ width: '100%', height: 56, borderRadius: 2 }}
              />
            </Badge>
          </Grid>
        </Grid>
      </StyledPaper>

      {/* Users Table */}
      <StyledPaper>
        <Box sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.02) }}>
                <StyledTableCell>User</StyledTableCell>
                <StyledTableCell>Contact</StyledTableCell>
                <StyledTableCell align="center">Role</StyledTableCell>
                <StyledTableCell align="center">Organization</StyledTableCell>
                <StyledTableCell align="center">Status</StyledTableCell>
                <StyledTableCell align="center">Signature</StyledTableCell>
                <StyledTableCell align="right">Actions</StyledTableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user, index) => (
                  <Slide direction="up" in mountOnEnter unmountOnExit timeout={300 + index * 50} key={user._id}>
                    <StyledTableRow>
                      <StyledTableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Badge
                            overlap="circular"
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                            badgeContent={
                              <Tooltip title={user.active !== false ? 'Active' : 'Inactive'} arrow>
                                <Box
                                  sx={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    bgcolor: user.active !== false ? theme.palette.success.main : theme.palette.grey[400],
                                    border: `2px solid ${theme.palette.background.paper}`
                                  }}
                                />
                              </Tooltip>
                            }
                          >
                            <Avatar sx={{
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              color: theme.palette.primary.main,
                              width: 40,
                              height: 40,
                              fontWeight: 600
                            }}>
                              {getUserInitials(user)}
                            </Avatar>
                          </Badge>
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {user.firstName} {user.lastName}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              @{user.username}
                            </Typography>
                          </Box>
                        </Box>
                      </StyledTableCell>

                      <StyledTableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <EmailIcon fontSize="small" color="action" />
                          <Typography variant="body2">{user.email}</Typography>
                        </Box>
                      </StyledTableCell>

                      <StyledTableCell align="center">
                        <FormControl size="small" fullWidth>
                          <Select
                            value={user.role?._id || user.role || ''}
                            onChange={(e) => handleRoleChange(user._id, e.target.value)}
                            renderValue={(selected) => {
                              const role = roles.find(r => r._id === selected);
                              return (
                                <RoleChip
                                  size="small"
                                  label={role?.name || 'Select Role'}
                                  role={role?.name}
                                  icon={getRoleIcon(role?.name)}
                                />
                              );
                            }}
                            sx={{ borderRadius: 2 }}
                          >
                            {roles.map(role => (
                              <MenuItem key={role._id} value={role._id}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  {getRoleIcon(role.name)}
                                  {role.name}
                                </Box>
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </StyledTableCell>

                      <StyledTableCell align="center">
                        <FormControl size="small" fullWidth>
                          <Select
                            value={user.organization?._id || user.organization || ''}
                            onChange={(e) => handleOrganizationChange(user._id, e.target.value)}
                            displayEmpty
                            sx={{ borderRadius: 2 }}
                          >
                            <MenuItem value="">None</MenuItem>
                            {organizations.map(org => (
                              <MenuItem key={org._id} value={org._id}>
                                {org.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </StyledTableCell>

                      <StyledTableCell align="center">
                        <Chip
                          size="small"
                          icon={<CheckCircleIcon />}
                          label="Active"
                          color="success"
                          variant="outlined"
                        />
                      </StyledTableCell>

                      <StyledTableCell align="center">
                        {user.signature ? (
                          <Tooltip title="View Signature" arrow>
                            <Avatar
                              sx={{
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                width: 40,
                                height: 40,
                                margin: '0 auto'
                              }}
                            >
                              <img
                                src={`data:image/png;base64,${user.signature}`}
                                alt="User Signature"
                                style={{ maxWidth: '100%', maxHeight: '100%' }}
                              />
                            </Avatar>
                          </Tooltip>
                        ) : (
                          <Chip
                            size="small"
                            label="No Signature"
                            variant="outlined"
                          />
                        )}
                      </StyledTableCell>

                      <StyledTableCell align="right">
                        <ActionButtonsContainer>
                          <Tooltip title="Edit User" arrow TransitionComponent={Zoom}>
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditUser(user);
                              }}
                              sx={{
                                color: theme.palette.primary.main,
                                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.1) }
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete User" arrow TransitionComponent={Zoom}>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedUser(user);
                                setOpenDeleteDialog(true);
                              }}
                              sx={{
                                '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.1) }
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="More Actions" arrow TransitionComponent={Zoom}>
                            <IconButton size="small">
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </ActionButtonsContainer>
                      </StyledTableCell>
                    </StyledTableRow>
                  </Slide>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <Fade in>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ width: 80, height: 80, bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                          <PersonIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />
                        </Avatar>
                        <Typography variant="h6" color="textSecondary">
                          No users found
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {search || filterRole !== 'all' || filterOrg !== 'all'
                            ? 'Try adjusting your filters'
                            : 'Get started by creating your first user'}
                        </Typography>
                        {(search || filterRole !== 'all' || filterOrg !== 'all') ? (
                          <Button
                            variant="outlined"
                            onClick={() => {
                              setSearch('');
                              setFilterRole('all');
                              setFilterOrg('all');
                            }}
                          >
                            Clear Filters
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => {
                              resetForm();
                              setEditMode(false);
                              setOpenAddUser(true);
                            }}
                          >
                            Add your first user
                          </Button>
                        )}
                      </Box>
                    </Fade>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>

        <Divider />

        <TablePagination
          component="div"
          count={filteredUsers.length}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
          sx={{
            borderTop: 'none',
            '.MuiTablePagination-select': {
              borderRadius: 2,
            }
          }}
        />
      </StyledPaper>

      {/* Add User Dialog */}
      <StyledDialog
        open={openAddUser}
        onClose={() => {
          setOpenAddUser(false);
          resetForm();
        }}
        maxWidth="md"
        fullWidth
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
      >
        <DialogTitle sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 2
        }}>
          <Box display="flex" alignItems="center" gap={1}>
            <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
              <AddIcon />
            </Avatar>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Add New User
            </Typography>
          </Box>
          <IconButton onClick={() => {
            setOpenAddUser(false);
            resetForm();
          }} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="First Name *"
                value={newUser.firstName}
                onChange={e => setNewUser({ ...newUser, firstName: e.target.value })}
                error={!!formErrors.firstName}
                helperText={formErrors.firstName}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon fontSize="small" color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={newUser.lastName}
                onChange={e => setNewUser({ ...newUser, lastName: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon fontSize="small" color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Username *"
                value={newUser.username}
                onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                error={!!formErrors.username}
                helperText={formErrors.username}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AssignmentIndIcon fontSize="small" color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email *"
                type="email"
                value={newUser.email}
                onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                error={!!formErrors.email}
                helperText={formErrors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon fontSize="small" color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Password *"
                type={showPassword ? 'text' : 'password'}
                value={newUser.password}
                onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                error={!!formErrors.password}
                helperText={formErrors.password || 'Minimum 8 characters with uppercase and number'}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOffIcon /> : <ViewIcon />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Confirm Password *"
                type="password"
                value={newUser.confirmPassword}
                onChange={e => setNewUser({ ...newUser, confirmPassword: e.target.value })}
                error={!!formErrors.confirmPassword}
                helperText={formErrors.confirmPassword}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!formErrors.role}>
                <InputLabel>Role *</InputLabel>
                <Select
                  value={newUser.role}
                  label="Role *"
                  onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <MenuItem value="">
                    <em>Select Role</em>
                  </MenuItem>
                  {roles.map(role => (
                    <MenuItem key={role._id} value={role._id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getRoleIcon(role.name)}
                        {role.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {formErrors.role && <FormHelperText>{formErrors.role}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Organization</InputLabel>
                <Select
                  value={newUser.organization}
                  label="Organization"
                  onChange={e => setNewUser({ ...newUser, organization: e.target.value })}
                >
                  <MenuItem value="">
                    <em>Select Organization</em>
                  </MenuItem>
                  {organizations.map(org => (
                    <MenuItem key={org._id} value={org._id}>
                      {org.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Signature Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                <DrawIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Signature *
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={clearSignature}
                >
                  Clear Signature
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <SignaturePad>
                <SignatureCanvas
                  ref={signatureRef}
                  onEnd={updateSignature}
                  onBegin={() => setSignatureError('')}
                  canvasProps={{
                    width: 500,
                    height: 200,
                    style: { width: '100%', height: '100%' }
                  }}
                />
              </SignaturePad>
              {signatureError && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                  {signatureError}
                </Typography>
              )}
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button
            onClick={() => {
              setOpenAddUser(false);
              resetForm();
            }}
            variant="outlined"
            sx={{ borderRadius: 2, px: 4 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddUser}
            variant="contained"
            startIcon={<SaveIcon />}
            sx={{
              borderRadius: 2,
              px: 4,
              background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.primary.light} 90%)`,
            }}
          >
            Create User
          </Button>
        </DialogActions>
      </StyledDialog>

      {/* Edit User Dialog */}
      <StyledDialog
        open={openEditUser}
        onClose={() => {
          setOpenEditUser(false);
          resetForm();
          setSelectedUser(null);
          setEditMode(false);
        }}
        maxWidth="md"
        fullWidth
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
      >
        <DialogTitle sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 2
        }}>
          <Box display="flex" alignItems="center" gap={1}>
            <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
              <EditIcon />
            </Avatar>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Edit User
            </Typography>
          </Box>
          <IconButton onClick={() => {
            setOpenEditUser(false);
            resetForm();
            setSelectedUser(null);
            setEditMode(false);
          }} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="First Name *"
                value={newUser.firstName}
                onChange={e => setNewUser({ ...newUser, firstName: e.target.value })}
                error={!!formErrors.firstName}
                helperText={formErrors.firstName}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon fontSize="small" color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={newUser.lastName}
                onChange={e => setNewUser({ ...newUser, lastName: e.target.value })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon fontSize="small" color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Username *"
                value={newUser.username}
                onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                error={!!formErrors.username}
                helperText={formErrors.username}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AssignmentIndIcon fontSize="small" color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email *"
                type="email"
                value={newUser.email}
                onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                error={!!formErrors.email}
                helperText={formErrors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon fontSize="small" color="action" />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="New Password (leave blank to keep current)"
                type={showPassword ? 'text' : 'password'}
                value={newUser.password}
                onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                error={!!formErrors.password}
                helperText={formErrors.password}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOffIcon /> : <ViewIcon />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Confirm New Password"
                type="password"
                value={newUser.confirmPassword}
                onChange={e => setNewUser({ ...newUser, confirmPassword: e.target.value })}
                error={!!formErrors.confirmPassword}
                helperText={formErrors.confirmPassword}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!formErrors.role}>
                <InputLabel>Role *</InputLabel>
                <Select
                  value={newUser.role}
                  label="Role *"
                  onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <MenuItem value="">
                    <em>Select Role</em>
                  </MenuItem>
                  {roles.map(role => (
                    <MenuItem key={role._id} value={role._id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getRoleIcon(role.name)}
                        {role.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {formErrors.role && <FormHelperText>{formErrors.role}</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Organization</InputLabel>
                <Select
                  value={newUser.organization}
                  label="Organization"
                  onChange={e => setNewUser({ ...newUser, organization: e.target.value })}
                >
                  <MenuItem value="">
                    <em>Select Organization</em>
                  </MenuItem>
                  {organizations.map(org => (
                    <MenuItem key={org._id} value={org._id}>
                      {org.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Signature Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                <DrawIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Signature {newUser.signature ? '(Current signature exists)' : ''}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={clearSignature}
                >
                  Clear Signature
                </Button>
                {newUser.signature && (
                  <Typography variant="caption" color="textSecondary">
                    Draw new signature to replace existing one
                  </Typography>
                )}
              </Box>
            </Grid>

            <Grid item xs={12}>
              <SignaturePad>
                <SignatureCanvas
                  ref={signatureRef}
                  onEnd={updateSignature}
                  onBegin={() => setSignatureError('')}
                  canvasProps={{
                    width: 500,
                    height: 200,
                    style: { width: '100%', height: '100%' }
                  }}
                />
              </SignaturePad>
              {signatureError && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                  {signatureError}
                </Typography>
              )}
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button
            onClick={() => {
              setOpenEditUser(false);
              resetForm();
              setSelectedUser(null);
              setEditMode(false);
            }}
            variant="outlined"
            sx={{ borderRadius: 2, px: 4 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpdateUser}
            variant="contained"
            startIcon={<SaveIcon />}
            sx={{
              borderRadius: 2,
              px: 4,
              background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.primary.light} 90%)`,
            }}
          >
            Update User
          </Button>
        </DialogActions>
      </StyledDialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        TransitionComponent={Zoom}
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          color: theme.palette.error.main
        }}>
          <WarningIcon />
          <Typography variant="h6">Confirm Delete</Typography>
        </DialogTitle>

        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Are you sure you want to delete user{' '}
            <strong>{selectedUser?.firstName} {selectedUser?.lastName}</strong>?
          </Typography>
          <Typography variant="body2" color="error" sx={{ mt: 2, p: 2, bgcolor: alpha(theme.palette.error.main, 0.1), borderRadius: 2 }}>
            <InfoIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
            This action cannot be undone. All user data will be permanently removed.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => setOpenDeleteDialog(false)}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            startIcon={<DeleteIcon />}
            sx={{
              borderRadius: 2,
              background: `linear-gradient(45deg, ${theme.palette.error.main} 30%, ${theme.palette.error.light} 90%)`,
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={alert.open}
        autoHideDuration={5000}
        onClose={() => setAlert({ ...alert, open: false })}
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={alert.severity}
          variant="filled"
          sx={{
            borderRadius: 2,
            boxShadow: theme.shadows[8],
            minWidth: 300
          }}
          action={
            <IconButton size="small" color="inherit" onClick={() => setAlert({ ...alert, open: false })}>
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        >
          {alert.message}
        </Alert>
      </Snackbar>

      {/* Global Styles */}
      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </Box>
  );
};

export default UserManagement;