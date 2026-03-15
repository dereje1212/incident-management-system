// pages/Admin/MenuManagement.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  CircularProgress,
  Snackbar,
  Alert,
  Chip,
  FormControlLabel,
  Checkbox,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
} from "@mui/material";

import { 
  Edit, 
  Delete, 
  Add, 
  Search as SearchIcon,
  Clear as ClearIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  Assignment as AssignmentIcon,
  ShoppingCart as ShoppingCartIcon,
  Inventory as InventoryIcon,
  Receipt as ReceiptIcon,
  BarChart as BarChartIcon,
  Folder as FolderIcon,
  Description as DescriptionIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  Menu as MenuIcon,
} from "@mui/icons-material";

import api from "../../services/api";

// Predefined icon options
const ICON_OPTIONS = [
  { value: "DashboardIcon", label: "Dashboard", icon: <DashboardIcon /> },
  { value: "PeopleIcon", label: "People", icon: <PeopleIcon /> },
  { value: "SettingsIcon", label: "Settings", icon: <SettingsIcon /> },
  { value: "AssignmentIcon", label: "Assignment", icon: <AssignmentIcon /> },
  { value: "ShoppingCartIcon", label: "Shopping Cart", icon: <ShoppingCartIcon /> },
  { value: "InventoryIcon", label: "Inventory", icon: <InventoryIcon /> },
  { value: "ReceiptIcon", label: "Receipt", icon: <ReceiptIcon /> },
  { value: "BarChartIcon", label: "Bar Chart", icon: <BarChartIcon /> },
  { value: "FolderIcon", label: "Folder", icon: <FolderIcon /> },
  { value: "DescriptionIcon", label: "Description", icon: <DescriptionIcon /> },
  { value: "LockIcon", label: "Lock", icon: <LockIcon /> },
  { value: "PersonIcon", label: "Person", icon: <PersonIcon /> },
  { value: "MenuIcon", label: "Menu", icon: <MenuIcon /> },
];

const MenuManagement = () => {
  // State
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentMenu, setCurrentMenu] = useState(null);
  const [search, setSearch] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  /* =========================
     Load Menus
  ========================== */
  const fetchMenus = async () => {
    try {
      setLoading(true);
      const res = await api.get("/menus");
      
      // Handle response based on your API structure
      if (res.data && res.data.success) {
        setMenus(res.data.data || []);
      } else if (Array.isArray(res.data)) {
        setMenus(res.data);
      } else if (res.data && Array.isArray(res.data.data)) {
        setMenus(res.data.data);
      } else {
        setMenus([]);
      }
    } catch (err) {
      console.error("Error fetching menus:", err);
      setSnackbar({ 
        open: true, 
        message: err.response?.data?.error || err.message || "Failed to load menus", 
        severity: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  /* =========================
     Helper function to render icon
  ========================== */
  const renderIcon = (iconName) => {
    if (!iconName) return null;
    const iconOption = ICON_OPTIONS.find(opt => opt.value === iconName);
    return iconOption ? iconOption.icon : <MenuIcon />;
  };

  /* =========================
     Filtered menus based on search
  ========================== */
  const filteredMenus = menus.filter(menu => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      menu.name?.toLowerCase().includes(searchLower) ||
      menu.path?.toLowerCase().includes(searchLower) ||
      menu.group?.toLowerCase().includes(searchLower)
    );
  });

  /* =========================
     Handlers
  ========================== */
  const handleOpenDialog = (menu = null) => {
    if (menu) {
      // Edit existing menu
      setCurrentMenu({
        _id: menu._id,
        name: menu.name || "",
        path: menu.path || "",
        icon: menu.icon || "",
        group: menu.group || "",
        isActive: menu.isActive !== false
      });
    } else {
      // Create new menu
      setCurrentMenu({
        name: "",
        path: "",
        icon: "",
        group: "",
        isActive: true
      });
    }
    setOpenDialog(true);
  };
  
  const handleCloseDialog = () => {
    setCurrentMenu(null);
    setOpenDialog(false);
  };

  const handleSaveMenu = async () => {
    // Validate required fields
    if (!currentMenu?.name) {
      setSnackbar({ 
        open: true, 
        message: "Menu name is required", 
        severity: "error" 
      });
      return;
    }

    try {
      setLoading(true);
      
      // Prepare data for backend - auto-generate key and set default order
      const menuData = {
        name: currentMenu.name,
        key: currentMenu.name.toLowerCase().replace(/\s+/g, '_'), // Auto-generated for backend
        path: currentMenu.path || "",
        icon: currentMenu.icon || "",
        group: currentMenu.group || "",
        order: 0, // Default order
        isActive: currentMenu.isActive !== false
      };

      if (currentMenu._id) {
        // UPDATE
        await api.put(`/menus/${currentMenu._id}`, menuData);
        setSnackbar({ open: true, message: "Menu updated successfully", severity: "success" });
      } else {
        // CREATE
        await api.post("/menus", menuData);
        setSnackbar({ open: true, message: "Menu created successfully", severity: "success" });
      }
      
      await fetchMenus();
      handleCloseDialog();
      
    } catch (err) {
      setSnackbar({ 
        open: true, 
        message: err.response?.data?.error || err.message || "Failed to save menu", 
        severity: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMenu = async (id) => {
    if (!window.confirm("Are you sure you want to delete this menu?")) return;
    
    try {
      setLoading(true);
      await api.delete(`/menus/${id}`);
      setSnackbar({ open: true, message: "Menu deleted successfully", severity: "success" });
      await fetchMenus();
    } catch (err) {
      setSnackbar({ 
        open: true, 
        message: err.response?.data?.error || err.message || "Failed to delete menu", 
        severity: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     Render
  ========================== */
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">Menu Management</Typography>
        <Button 
          variant="contained" 
          startIcon={<Add />} 
          onClick={() => handleOpenDialog()}
        >
          Add Menu
        </Button>
      </Box>

      {/* Search Bar */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search menus by name, path, or group..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: search && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearch('')}>
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            )
          }}
        />
      </Paper>

      {/* Menus Table */}
      <Paper>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Icon</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Path</TableCell>
                <TableCell>Group</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredMenus.length > 0 ? (
                filteredMenus.map((menu) => (
                  <TableRow key={menu._id} hover>
                    <TableCell>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.light' }}>
                        {renderIcon(menu.icon)}
                      </Avatar>
                    </TableCell>
                    <TableCell>{menu.name}</TableCell>
                    <TableCell>{menu.path || '-'}</TableCell>
                    <TableCell>
                      {menu.group ? (
                        <Chip label={menu.group} size="small" color="primary" variant="outlined" />
                      ) : '-'}
                    </TableCell>
                    <TableCell align="center">
                      <Chip 
                        label={menu.isActive ? 'Active' : 'Inactive'} 
                        size="small"
                        color={menu.isActive ? 'success' : 'error'}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton onClick={() => handleOpenDialog(menu)} size="small">
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton onClick={() => handleDeleteMenu(menu._id)} size="small">
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography color="textSecondary">
                      {search ? 'No menus match your search' : 'No menus found. Click "Add Menu" to create one.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{currentMenu?._id ? "Edit Menu" : "Add Menu"}</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField
            label="Menu Name *"
            value={currentMenu?.name || ""}
            onChange={(e) => setCurrentMenu({ ...currentMenu, name: e.target.value })}
            fullWidth
            required
            autoFocus
          />
          
          <TextField
            label="Path"
            value={currentMenu?.path || ""}
            onChange={(e) => setCurrentMenu({ ...currentMenu, path: e.target.value })}
            fullWidth
            helperText="Route path (e.g., /dashboard)"
          />
          
          <FormControl fullWidth>
            <InputLabel>Icon</InputLabel>
            <Select
              value={currentMenu?.icon || ""}
              label="Icon"
              onChange={(e) => setCurrentMenu({ ...currentMenu, icon: e.target.value })}
              renderValue={(selected) => {
                const iconOption = ICON_OPTIONS.find(opt => opt.value === selected);
                return (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {iconOption?.icon}
                    {iconOption?.label}
                  </Box>
                );
              }}
            >
              <MenuItem value="">
                <em>None</em>
              </MenuItem>
              {ICON_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {option.icon}
                    {option.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <TextField
            label="Group"
            value={currentMenu?.group || ""}
            onChange={(e) => setCurrentMenu({ ...currentMenu, group: e.target.value })}
            fullWidth
            helperText="Group menus together (e.g., Settings, Reports)"
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={currentMenu?.isActive !== false}
                onChange={(e) => setCurrentMenu({ ...currentMenu, isActive: e.target.checked })}
              />
            }
            label="Active"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleSaveMenu}
            disabled={!currentMenu?.name}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default MenuManagement;