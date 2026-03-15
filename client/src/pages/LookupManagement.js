import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Stack,
  Chip,
  Card,
  CardContent,
  useTheme,
  alpha,
  Skeleton
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Business as BusinessIcon,
  Category as CategoryIcon,
  LocationOn as LocationIcon,
  Storage as StorageIcon
} from "@mui/icons-material";
import api from "../services/api";

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================
// Reason: Centralizing configuration makes it easier to maintain and modify
// Icon colors are mapped to theme colors for consistent visual hierarchy
const LOOKUP_CONFIG = [
  { label: "Organizations", path: "organizations", icon: BusinessIcon, iconColor: "primary", description: "Manage companies and institutions" },
  { label: "Sectors", path: "sectors", icon: CategoryIcon, iconColor: "secondary", description: "Manage industry sectors" },
  { label: "Regions", path: "regions", icon: LocationIcon, iconColor: "success", description: "Manage geographic regions" },
  { label: "Sub Cities", path: "subcities", icon: LocationIcon, iconColor: "info", description: "Manage sub-city divisions" },
  { label: "Districts", path: "districts", icon: LocationIcon, iconColor: "warning", description: "Manage districts within sub-cities" },
  { label: "Towns", path: "towns", icon: LocationIcon, iconColor: "error", description: "Manage towns within districts" },
];

// Reason: Magic numbers extracted as constants for better maintainability
const ALERT_DURATION = 3000;
const DIALOG_MAX_WIDTH = "sm";
const SKELETON_ROWS = 3;
const DEBOUNCE_DELAY = 300;


const useLookupData = (currentPath) => {
  const [data, setData] = useState([]);
  const [relatedData, setRelatedData] = useState({
    sectors: [],
    regions: [],
    subcities: [],
    districts: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Reason: useCallback ensures this function doesn't recreate on every render
  const loadData = useCallback(async () => {
    if (!currentPath) return;

    setLoading(true);
    setError("");

    try {
      // Primary data fetch
      const response = await api.get(`/lookups/${currentPath}`);
      setData(response.data.data || []);

      // Reason: Using Promise.allSettled for parallel requests without failing fast
      // This ensures all requests complete even if some fail
      const relatedRequests = [];
      
      // Load related data based on current path
      // Reason: Conditional loading prevents unnecessary API calls
      if (currentPath === "organizations") {
        relatedRequests.push(
          api.get("/lookups/sectors").then(res => 
            setRelatedData(prev => ({ ...prev, sectors: res.data.data || [] }))
          )
        );
      }
      
      if (currentPath === "subcities") {
        relatedRequests.push(
          api.get("/lookups/regions").then(res => 
            setRelatedData(prev => ({ ...prev, regions: res.data.data || [] }))
          )
        );
      }
      
      if (currentPath === "districts") {
        relatedRequests.push(
          api.get("/lookups/subcities").then(res => 
            setRelatedData(prev => ({ ...prev, subcities: res.data.data || [] }))
          )
        );
      }
      
      if (currentPath === "towns") {
        relatedRequests.push(
          api.get("/lookups/districts").then(res => 
            setRelatedData(prev => ({ ...prev, districts: res.data.data || [] }))
          )
        );
      }

      await Promise.allSettled(relatedRequests);
    } catch (err) {
      setError(err.response?.data?.error || "Error loading data");
      console.error("Load error:", err);
    } finally {
      setLoading(false);
    }
  }, [currentPath]);

  // Reason: Auto-dismiss success messages after duration
  const showSuccess = useCallback((message) => {
    setSuccess(message);
    setTimeout(() => setSuccess(""), ALERT_DURATION);
  }, []);

  return {
    data,
    relatedData,
    loading,
    error,
    success,
    setError,
    setSuccess,
    loadData,
    showSuccess
  };
};


// Reason: Separates dialog state management from component logic
const useFormDialog = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [dialogError, setDialogError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Reason: useCallback prevents recreation of these functions on each render
  const openDialog = useCallback((item = null) => {
    setEditingItem(item);
    setFormData(item || {});
    setDialogOpen(true);
    setDialogError("");
    setSubmitting(false);
  }, []);

  const closeDialog = useCallback(() => {
    setDialogOpen(false);
    setEditingItem(null);
    setFormData({});
    setDialogError("");
    setSubmitting(false);
  }, []);

  const updateFormData = useCallback((event) => {
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  const setSubmittingState = useCallback((isSubmitting) => {
    setSubmitting(isSubmitting);
  }, []);

  return {
    dialogOpen,
    editingItem,
    formData,
    dialogError,
    submitting,
    setDialogError,
    setSubmitting: setSubmittingState,
    openDialog,
    closeDialog,
    updateFormData
  };
};

// ============================================================================
// SUB-COMPONENT: Header
// ============================================================================
// Reason: Extracted for better readability and reusability
const Header = React.memo(({ loading, onRefresh, onAdd }) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <StorageIcon sx={{ fontSize: 32, color: "primary.main" }} />
      <Typography variant="h4" component="h1" fontWeight="500">
        Lookup Management
      </Typography>
    </Box>

    <Stack direction="row" spacing={2}>
      <Button
        variant="outlined"
        startIcon={<RefreshIcon />}
        onClick={onRefresh}
        disabled={loading}
      >
        Refresh
      </Button>

      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={onAdd}
        disabled={loading}
      >
        Add New
      </Button>
    </Stack>
  </Box>
));

// ============================================================================
// SUB-COMPONENT: AlertBanner
// ============================================================================
// Reason: Centralizes alert display logic
const AlertBanner = React.memo(({ error, success, onCloseError, onCloseSuccess }) => (
  <>
    {error && (
      <Alert severity="error" sx={{ mb: 3 }} onClose={onCloseError}>
        {error}
      </Alert>
    )}
    
    {success && (
      <Alert severity="success" sx={{ mb: 3 }} onClose={onCloseSuccess}>
        {success}
      </Alert>
    )}
  </>
));

// ============================================================================
// SUB-COMPONENT: DataTable
// ============================================================================
// Reason: Separates table rendering logic with loading states
const DataTable = React.memo(({ data, loading, onEdit, onDelete }) => {
  const theme = useTheme();

  // Show skeleton loading while fetching data
  if (loading) {
    return (
      <Box sx={{ p: 2 }}>
        {Array(SKELETON_ROWS).fill().map((_, index) => (
          <Skeleton 
            key={index} 
            height={60} 
            sx={{ my: 1 }}
            animation="wave"
          />
        ))}
      </Box>
    );
  }

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
            <TableCell sx={{ fontWeight: 600, width: '30%' }}>Name</TableCell>
            <TableCell sx={{ fontWeight: 600, width: '50%' }}>Details</TableCell>
            <TableCell sx={{ fontWeight: 600, width: '20%' }} align="right">Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                <Typography variant="body1" color="text.secondary">
                  No items found. Click "Add New" to create one.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            data.map((row) => (
              <TableRow 
                key={row._id}
                sx={{ 
                  "&:hover": { 
                    bgcolor: alpha(theme.palette.primary.main, 0.02) 
                  } 
                }}
              >
                <TableCell>
                  <Typography variant="body1" fontWeight="500">
                    {row.name}
                  </Typography>
                </TableCell>
                
                <TableCell>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {row.code && (
                      <Chip 
                        label={`Code: ${row.code}`} 
                        size="small"
                        variant="outlined"
                        color="primary"
                      />
                    )}
                    {row.description && (
                      <Chip 
                        label={row.description} 
                        size="small"
                        variant="outlined"
                      />
                    )}
                    {!row.code && !row.description && (
                      <Typography variant="body2" color="text.secondary">
                        No additional details
                      </Typography>
                    )}
                  </Stack>
                </TableCell>

                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <IconButton
                      onClick={() => onEdit(row)}
                      color="primary"
                      size="small"
                      title="Edit"
                    >
                      <EditIcon />
                    </IconButton>

                    <IconButton
                      onClick={() => onDelete(row._id)}
                      color="error"
                      size="small"
                      title="Delete"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
});

// ============================================================================
// SUB-COMPONENT: FormFields
const FormFields = ({ currentPath, formData, relatedData, onChange }) => {
  
  const renderSectorFields = () => (
    <>
      <TextField
        fullWidth
        margin="normal"
        label="Sector Name"
        name="name"
        value={formData.name || ""}
        onChange={onChange}
        required
        variant="outlined"
        placeholder="Enter sector name"
        autoFocus
        helperText="Enter the name of the industry sector"
      />

      
      <TextField
        fullWidth
        margin="normal"
        label="Description"
        name="description"
        value={formData.description || ""}
        onChange={onChange}
        multiline
        rows={3}
        variant="outlined"
        placeholder="Enter sector description"
        helperText="Optional: Detailed description of the sector"
      />
    </>
  );

  const renderRegionFields = () => (
    <>
      <TextField
        fullWidth
        margin="normal"
        label="Region Name"
        name="name"
        value={formData.name || ""}
        onChange={onChange}
        required
        variant="outlined"
        placeholder="Enter region name"
        autoFocus
        helperText="Enter the name of the geographic region"
      />
      
      <TextField
        fullWidth
        margin="normal"
        label="Description"
        name="description"
        value={formData.description || ""}
        onChange={onChange}
        multiline
        rows={3}
        variant="outlined"
        placeholder="Enter region description"
        helperText="Optional: Additional details about the region"
      />
    </>
  );

  const renderOrganizationFields = () => (
    <>
      <TextField
        fullWidth
        margin="normal"
        label="Organization Name"
        name="name"
        value={formData.name || ""}
        onChange={onChange}
        required
        variant="outlined"
        placeholder="Enter organization name"
        autoFocus
      />

      <FormControl fullWidth margin="normal" required>
        <InputLabel>Sector</InputLabel>
        <Select
          name="sector"
          value={formData.sector || ""}
          onChange={onChange}
          label="Sector"
        >
          {relatedData.sectors.length > 0 ? (
            relatedData.sectors.map(sector => (
              <MenuItem key={sector._id} value={sector._id}>
                {sector.name}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>No sectors available</MenuItem>
          )}
        </Select>
      </FormControl>

      <TextField
        fullWidth
        margin="normal"
        label="Description"
        name="description"
        value={formData.description || ""}
        onChange={onChange}
        multiline
        rows={2}
        variant="outlined"
        placeholder="Enter organization description"
      />
    </>
  );

  const renderSubCityFields = () => (
    <>
      <FormControl fullWidth margin="normal" required>
        <InputLabel>Region</InputLabel>
        <Select
          name="region"
          value={formData.region || ""}
          onChange={onChange}
          label="Region"
        >
          {relatedData.regions.length > 0 ? (
            relatedData.regions.map(region => (
              <MenuItem key={region._id} value={region._id}>
                {region.name}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>No regions available</MenuItem>
          )}
        </Select>
      </FormControl>

      <TextField
        fullWidth
        margin="normal"
        label="Sub City Name"
        name="name"
        value={formData.name || ""}
        onChange={onChange}
        required
        variant="outlined"
        placeholder="Enter sub city name"
        autoFocus
      />
      
      <TextField
        fullWidth
        margin="normal"
        label="Description"
        name="description"
        value={formData.description || ""}
        onChange={onChange}
        multiline
        rows={2}
        variant="outlined"
        placeholder="Enter sub city description"
      />
    </>
  );

  const renderDistrictFields = () => (
    <>
      <FormControl fullWidth margin="normal" required>
        <InputLabel>Sub City</InputLabel>
        <Select
          name="subCity"
          value={formData.subCity || ""}
          onChange={onChange}
          label="Sub City"
        >
          {relatedData.subcities.length > 0 ? (
            relatedData.subcities.map(city => (
              <MenuItem key={city._id} value={city._id}>
                {city.name}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>No sub cities available</MenuItem>
          )}
        </Select>
      </FormControl>

      <TextField
        fullWidth
        margin="normal"
        label="District Name"
        name="name"
        value={formData.name || ""}
        onChange={onChange}
        required
        variant="outlined"
        placeholder="Enter district name"
        autoFocus
      />
      
      <TextField
        fullWidth
        margin="normal"
        label="Description"
        name="description"
        value={formData.description || ""}
        onChange={onChange}
        multiline
        rows={2}
        variant="outlined"
        placeholder="Enter district description"
      />
    </>
  );

  const renderTownFields = () => (
    <>
      <FormControl fullWidth margin="normal" required>
        <InputLabel>District</InputLabel>
        <Select
          name="district"
          value={formData.district || ""}
          onChange={onChange}
          label="District"
        >
          {relatedData.districts.length > 0 ? (
            relatedData.districts.map(district => (
              <MenuItem key={district._id} value={district._id}>
                {district.name}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>No districts available</MenuItem>
          )}
        </Select>
      </FormControl>

      <TextField
        fullWidth
        margin="normal"
        label="Town Name"
        name="name"
        value={formData.name || ""}
        onChange={onChange}
        required
        variant="outlined"
        placeholder="Enter town name"
        autoFocus
      />
      
      <TextField
        fullWidth
        margin="normal"
        label="Description"
        name="description"
        value={formData.description || ""}
        onChange={onChange}
        multiline
        rows={2}
        variant="outlined"
        placeholder="Enter town description"
      />
    </>
  );

  // Reason: Object map for cleaner dispatch logic
  const fieldRenderers = {
    sectors: renderSectorFields,
    regions: renderRegionFields,
    organizations: renderOrganizationFields,
    subcities: renderSubCityFields,
    districts: renderDistrictFields,
    towns: renderTownFields
  };

  const renderer = fieldRenderers[currentPath];
  
  // Reason: Fallback for unconfigured paths
  if (!renderer) {
    return (
      <Alert severity="warning" sx={{ mt: 2 }}>
        Form configuration not found for {currentPath}
      </Alert>
    );
  }

  return renderer();
};

// ============================================================================
// MAIN COMPONENT: LookupManagement
// ============================================================================
const LookupManagement = () => {
  const theme = useTheme();
  const [tabValue, setTabValue] = useState(0);
  
  // Reason: Memoize current config to prevent unnecessary recalculations
  const currentConfig = useMemo(() => LOOKUP_CONFIG[tabValue], [tabValue]);
  const currentPath = currentConfig?.path || "";

  // Custom hooks for data and dialog management
  const {
    data,
    relatedData,
    loading,
    error,
    success,
    setError,
    setSuccess,
    loadData,
    showSuccess
  } = useLookupData(currentPath);

  const {
    dialogOpen,
    editingItem,
    formData,
    dialogError,
    submitting,
    setDialogError,
    setSubmitting,
    openDialog,
    closeDialog,
    updateFormData
  } = useFormDialog();

  // Load data when tab changes
  useEffect(() => {
    loadData();
  }, [tabValue, loadData]);

  // Reason: Handle form submission with loading state
  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setDialogError("");
      
      const submitData = { ...formData };
      const url = editingItem 
        ? `/lookups/${currentPath}/${editingItem._id}`
        : `/lookups/${currentPath}`;
      
      const method = editingItem ? api.put : api.post;
      
      await method(url, submitData);
      
      showSuccess(editingItem ? "Item updated successfully" : "Item created successfully");
      closeDialog();
      await loadData();
    } catch (err) {
      setDialogError(err.response?.data?.error || "Error saving data");
      console.error("Submit error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Reason: Handle delete with confirmation
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item? This action cannot be undone.")) return;

    try {
      await api.delete(`/lookups/${currentPath}/${id}`);
      showSuccess("Item deleted successfully");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || "Error deleting item");
      console.error("Delete error:", err);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Header 
        loading={loading} 
        onRefresh={loadData} 
        onAdd={() => openDialog()} 
      />

      <AlertBanner 
        error={error}
        success={success}
        onCloseError={() => setError("")}
        onCloseSuccess={() => setSuccess("")}
      />

      <Card elevation={3}>
        <CardContent sx={{ p: 0 }}>
          {/* Tabs Navigation */}
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              bgcolor: theme.palette.background.default,
              "& .MuiTab-root": {
                minHeight: 64,
                fontSize: "0.9rem",
                fontWeight: 500
              }
            }}
          >
            {LOOKUP_CONFIG.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <Tab 
                  key={tab.path}
                  label={
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <Typography variant="body2">{tab.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {tab.description}
                      </Typography>
                    </Box>
                  }
                  icon={<IconComponent sx={{ color: `${tab.iconColor}.main` }} />}
                  iconPosition="start"
                  sx={{ 
                    textTransform: "none",
                    "&.Mui-selected": {
                      color: "primary.main",
                      fontWeight: 600
                    }
                  }}
                />
              );
            })}
          </Tabs>

          {/* Data Table */}
          <Box sx={{ p: 3 }}>
            <DataTable 
              data={data}
              loading={loading && !dialogOpen}
              onEdit={openDialog}
              onDelete={handleDelete}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth={DIALOG_MAX_WIDTH}
        PaperProps={{
          elevation: 8,
          sx: { borderRadius: 2 }
        }}
      >
        <DialogTitle sx={{ 
          borderBottom: 1, 
          borderColor: "divider",
          pb: 2
        }}>
          <Typography variant="h6" component="div" fontWeight="600">
            {editingItem ? "Edit Item" : "Add New Item"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {currentConfig?.label}
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ pt: 3 }}>
          {dialogError && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setDialogError("")}>
              {dialogError}
            </Alert>
          )}
          
          <Box component="form" noValidate>
            <FormFields 
              currentPath={currentPath}
              formData={formData}
              relatedData={relatedData}
              onChange={updateFormData}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 2, borderTop: 1, borderColor: "divider" }}>
          <Button 
            onClick={closeDialog}
            variant="outlined"
            disabled={submitting}
          >
            Cancel
          </Button>

          <Button 
            variant="contained" 
            onClick={handleSubmit}
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={20} /> : null}
          >
            {submitting ? "Saving..." : (editingItem ? "Update" : "Create")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LookupManagement;