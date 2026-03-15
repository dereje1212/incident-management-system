

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box,
    Typography,
    Paper,
    Grid,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormControlLabel,
    Checkbox,
    Radio,
    RadioGroup,
    FormLabel,
    FormGroup,
    Divider,
    Alert,
    CircularProgress,

} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import WorkflowActions from '../components/WorkflowActions';

// Generate consistent color based on state name
const getStateColor = (state) => {
    if (!state) return { color: '#6B7280', bgColor: '#F3F4F6' };

    // Generate a hash from the state name for consistent coloring
    const hash = state.split('').reduce((acc, char) => {
        return char.charCodeAt(0) + ((acc << 5) - acc);
    }, 0);

    // Predefined color pairs for different states
    const colorPairs = [
        { color: '#6B7280', bgColor: '#F3F4F6' }, // gray
        { color: '#2563EB', bgColor: '#DBEAFE' }, // blue
        { color: '#B45309', bgColor: '#FEF3C7' }, // orange
        { color: '#059669', bgColor: '#D1FAE5' }, // green
        { color: '#7C3AED', bgColor: '#EDE9FE' }, // purple
        { color: '#DB2777', bgColor: '#FCE7F3' }, // pink
        { color: '#DC2626', bgColor: '#FEE2E2' }, // red
        { color: '#0D9488', bgColor: '#CCFBF1' }, // teal
        { color: '#4F46E5', bgColor: '#E0E7FF' }, // indigo
        { color: '#EA580C', bgColor: '#FFEDD5' }, // orange dark
        { color: '#16A34A', bgColor: '#DCFCE7' }, // green light
        { color: '#9333EA', bgColor: '#F3E8FF' }, // purple light
    ];

    // Use the hash to pick a consistent color pair
    const index = Math.abs(hash) % colorPairs.length;
    return colorPairs[index];
};

const IncidentForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isEditMode = !!id;

    // ============================================
    // STATE MANAGEMENT
    // ============================================
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [userLoading, setUserLoading] = useState(true);

    // ============================================
    // WORKFLOW STATE
    // ============================================
    const [workflowStatus, setWorkflowStatus] = useState(null);
    const [workflowHistory, setWorkflowHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);

    // ============================================
    // DYNAMIC DROPDOWN DATA (from MongoDB)
    // ============================================
    const [organizations, setOrganizations] = useState([]);
    const [sectors, setSectors] = useState([]);
    const [regions, setRegions] = useState([]);
    const [subCities, setSubCities] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [towns, setTowns] = useState([]);
    const initialDataLoaded = useRef(false);

    // ============================================
    // FORM DATA STATE (Status field removed - now using workflow)
    // ============================================
    const [formData, setFormData] = useState({
        reportDate: new Date(),
        reportTime: new Date(),
        organization: '',
        sector: '',
        region: '',
        subCity: '',
        district: '',
        town: '',
        specificArea: '',
        incidentType: '',
        incidentCategory: '',
        damageInflicted: {
            person: false,
            property: false,
            financial: false,
            brand: false
        },
        personDamageType: '',
        deathCount: '',
        injuredCount: '',
        noneVictim: false,
        estimatedPropertyDamage: '',
        propertyDamageCost: '',
        financialLossAmount: '',
        brandDamageDescription: '',
        brandDamageCost: '',
        description: '',
        modusOperandi: '',
        actionsTaken: {
            legal: false,
            administrative: false,
            none: false
        },
        executedBy: '',
        suspects: {
            arrestedCount: '',
            escapedCount: '',
            noneSuspect: false,
        },
        mainCause: '',
        expectedSupport: '',
        reportedByName: '',
        reportedByDate: new Date().toISOString().split('T')[0],
        reportedBySignature: '',
    });

    // ============================================
    // AUTO-FILL FROM USER SESSION
    // ============================================
    useEffect(() => {
        const loadUserProfile = async () => {
            setUserLoading(true);
            try {
                if (user) {
                    try {
                        const response = await api.get('/auth/me');
                        const userData = response.data.user || response.data.data || response.data;

                        setFormData(prev => ({
                            ...prev,
                            reportedByName: userData.name ||
                                `${userData.firstName || ''} ${userData.lastName || ''}`.trim() ||
                                userData.email?.split('@')[0] || '',
                            reportedBySignature: userData.signature || '',
                        }));
                    } catch (profileError) {
                        console.error('Error fetching user profile:', profileError);
                        setFormData(prev => ({
                            ...prev,
                            reportedByName: user.name ||
                                `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
                                user.email?.split('@')[0] || '',
                            reportedBySignature: user.signature || '',
                        }));
                    }
                }
            } catch (error) {
                console.error('Error loading user profile:', error);
            } finally {
                setUserLoading(false);
            }
        };

        loadUserProfile();
    }, [user]);

    // ============================================
    // LOAD INITIAL DATA
    // ============================================
    useEffect(() => {
        if (initialDataLoaded.current) {
            return;
        }

        initialDataLoaded.current = true;
        loadDropdownData();

        if (isEditMode) {
            loadIncidentData();
        }
    }, [isEditMode]);

    // ============================================
    // LOAD WORKFLOW DATA (for edit mode)
    // ============================================
    useEffect(() => {
        if (isEditMode && id) {
            loadWorkflowData();
        }
    }, [isEditMode, id]);

    const loadWorkflowData = async () => {
        try {
            // Get workflow status
            const statusResponse = await api.get(`/workflow/documents/Incident/${id}/status`);
            setWorkflowStatus(statusResponse.data);

            // Get workflow history
            const historyResponse = await api.get(`/workflow/documents/Incident/${id}/history`);
            setWorkflowHistory(historyResponse.data);
        } catch (error) {
            // No workflow exists yet - that's fine
            console.log('No workflow found for this incident');
        }
    };

    // Load all dropdown data from MongoDB
    const loadDropdownData = async () => {
        setLoading(true);
        try {
            const [orgRes, sectorRes, regionRes] = await Promise.all([
                api.get('/lookups/organizations'),
                api.get('/lookups/sectors'),
                api.get('/lookups/regions')
            ]);

            setOrganizations(orgRes.data.data || []);
            setSectors(sectorRes.data.data || []);
            setRegions(regionRes.data.data || []);
        } catch (error) {
            console.error('Error loading dropdown data:', error);
            setError('Failed to load form data');
        } finally {
            setLoading(false);
        }
    };

    // Load incident data for edit mode
    const loadIncidentData = async () => {
        try {
            const response = await api.get(`/incidents/${id}`);
            const incident = response.data.incident;

            setFormData({
                reportDate: incident.reportDate ? new Date(incident.reportDate) : new Date(),
                reportTime: incident.reportTime ?
                    new Date(`1970-01-01T${incident.reportTime}`) :
                    new Date(),
                organization: incident.organization?._id || '',
                sector: incident.sector?._id || '',
                region: incident.region?._id || '',
                subCity: incident.subCity?._id || '',
                district: incident.district?._id || '',
                town: incident.town?._id || '',
                specificArea: incident.specificArea || '',
                incidentType: incident.incidentType || '',
                incidentCategory: incident.incidentCategory || '',
                damageInflicted: {
                    person: incident.damageInflicted?.includes('person') || false,
                    property: incident.damageInflicted?.includes('property') || false,
                    financial: incident.damageInflicted?.includes('financial') || false,
                    brand: incident.damageInflicted?.includes('brand') || false
                },
                personDamageType: incident.personDamage?.type || '',
                deathCount: incident.personDamage?.deathCount || '',
                injuredCount: incident.personDamage?.injuredCount || '',
                noneVictim: incident.personDamage?.noneVictim || false,
                estimatedPropertyDamage: incident.propertyDamage?.estimatedAmount || '',
                propertyDamageCost: incident.propertyDamage?.cost || '',
                financialLossAmount: incident.financialLoss?.amount || '',
                brandDamageDescription: incident.brandDamage?.description || '',
                brandDamageCost: incident.brandDamage?.estimatedCost || '',
                description: incident.description || '',
                modusOperandi: incident.modusOperandi || '',
                actionsTaken: {
                    legal: incident.actionsTaken?.includes('legal') || false,
                    administrative: incident.actionsTaken?.includes('administrative') || false,
                    none: incident.actionsTaken?.includes('none') || false
                },
                executedBy: incident.executedBy || '',
                suspects: {
                    arrestedCount: incident.suspects?.arrestedCount?.toString() || '',
                    escapedCount: incident.suspects?.escapedCount?.toString() || '',
                    noneSuspect: incident.suspects?.noneSuspect || false
                },
                mainCause: incident.mainCause || '',
                expectedSupport: incident.expectedSupport || '',
                reportedByName: incident.reporterName || '',
                reportedBySignature: incident.reporterSignature || ''
            });

        } catch (error) {
            console.error("Error loading incident:", error);
            setError("Failed to load incident data");
        }
    };

    // Load dependent dropdowns
    useEffect(() => {
        if (formData.region) {
            loadSubCities(formData.region);
        }
    }, [formData.region]);

    useEffect(() => {
        if (formData.subCity) {
            loadDistricts(formData.subCity);
        }
    }, [formData.subCity]);

    useEffect(() => {
        if (formData.district) {
            loadTowns(formData.district);
        }
    }, [formData.district]);

    const loadSubCities = async (regionId) => {
        try {
            const response = await api.get(`/lookups/subcities?regionId=${regionId}`);
            setSubCities(response.data.data || []);
        } catch (error) {
            console.error('Error loading sub-cities:', error);
        }
    };

    const loadDistricts = async (subCityId) => {
        try {
            const response = await api.get(`/lookups/districts?subCityId=${subCityId}`);
            setDistricts(response.data.data || []);
        } catch (error) {
            console.error('Error loading districts:', error);
        }
    };

    const loadTowns = async (districtId) => {
        try {
            const response = await api.get(`/lookups/towns?districtId=${districtId}`);
            setTowns(response.data.data || []);
        } catch (error) {
            console.error('Error loading towns:', error);
        }
    };

    // ============================================
    // HANDLE FORM CHANGES
    // ============================================
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: type === 'checkbox' ? checked : (type === 'number' && value === '' ? null : value)
                }
            }));
        } else {
            if (type === 'checkbox') {
                setFormData(prev => ({
                    ...prev,
                    [name]: checked
                }));
            } else {
                setFormData(prev => ({ ...prev, [name]: value }));
            }
        }
    };

    const handleDateChange = (date) => {
        setFormData(prev => ({ ...prev, reportDate: date }));
    };

    const handleTimeChange = (time) => {
        setFormData(prev => ({ ...prev, reportTime: time }));
    };

    // ============================================
    // WORKFLOW HANDLERS
    // ============================================
    const handleWorkflowAction = async (result) => {
        try {
            // Refresh workflow data
            await loadWorkflowData();

            // Show success message
            if (result?.success) {
                setSuccess(`Status updated to ${result.newState}. Redirecting to incidents list...`);

                // Clear success message after 3 seconds
                setTimeout(() => setSuccess(''), 3000);
            }
        } catch (error) {
            console.error('Error refreshing workflow:', error);
        }
    };


    const toggleHistory = () => {
        setShowHistory(!showHistory);
    };

    // ============================================
    // FORM VALIDATION
    // ============================================
    const validateForm = () => {
        if (!formData.reportDate) return 'Report date is required';
        if (!formData.reportTime) return 'Report time is required';
        if (!formData.organization) return 'Organization is required';
        if (!formData.region) return 'Region is required';
        if (!formData.incidentType) return 'Incident type is required';
        if (!formData.incidentCategory) return 'Incident category is required';
        if (!formData.description) return 'Incident description is required';
        return null;
    };

    // ============================================
    // PREPARE DATA FOR SUBMISSION (Status field removed)
    // ============================================
    const prepareSubmitData = () => {
        const damageInflictedArray = Object.entries(formData.damageInflicted)
            .filter(([key, value]) => value === true)
            .map(([key]) => key);

        const actionsTakenArray = Object.entries(formData.actionsTaken)
            .filter(([key, value]) => value === true)
            .map(([key]) => key);

        const timeString = formData.reportTime
            ? `${formData.reportTime.getHours().toString().padStart(2, '0')}:${formData.reportTime.getMinutes().toString().padStart(2, '0')}`
            : '';

        // Handle personDamage - only include if person damage is inflicted
        let personDamage = null;
        if (formData.damageInflicted.person) {
            personDamage = {
                type: formData.personDamageType, // This will be 'death', 'bodily Injured', or 'minor'
                deathCount: formData.personDamageType === 'death' ?
                    (formData.deathCount ? parseInt(formData.deathCount) : 0) : 0,
                injuredCount: (formData.personDamageType === 'bodily Injured' || formData.personDamageType === 'minor') ?
                    (formData.injuredCount ? parseInt(formData.injuredCount) : 0) : 0,
                noneVictim: formData.noneVictim || false
            };
        }

        // Handle propertyDamage - only include if property damage is inflicted
        let propertyDamage = null;
        if (formData.damageInflicted.property) {
            propertyDamage = {
                estimatedAmount: formData.estimatedPropertyDamage ? parseFloat(formData.estimatedPropertyDamage) : null,
                cost: formData.propertyDamageCost ? parseFloat(formData.propertyDamageCost) : null
            };
        }

        // Handle financialLoss - only include if financial damage is inflicted
        let financialLoss = null;
        if (formData.damageInflicted.financial) {
            financialLoss = {
                amount: formData.financialLossAmount ? parseFloat(formData.financialLossAmount) : null
            };
        }

        // Handle brandDamage - only include if brand damage is inflicted
        let brandDamage = null;
        if (formData.damageInflicted.brand) {
            brandDamage = {
                description: formData.brandDamageDescription,
                estimatedCost: formData.brandDamageCost ? parseFloat(formData.brandDamageCost) : null
            };
        }
        const suspects = {
            arrestedCount: formData.suspects?.arrestedCount === '' ? null :
                (formData.suspects?.arrestedCount ? parseInt(formData.suspects.arrestedCount, 10) : null),
            escapedCount: formData.suspects?.escapedCount === '' ? null :
                (formData.suspects?.escapedCount ? parseInt(formData.suspects.escapedCount, 10) : null),
            noneSuspect: formData.suspects?.noneSuspect || false
        };

        return {
            reportDate: formData.reportDate,
            reportTime: timeString,
            organization: formData.organization,
            sector: formData.sector,
            region: formData.region,
            subCity: formData.subCity || null,
            district: formData.district || null,
            town: formData.town || null,
            specificArea: formData.specificArea,
            incidentType: formData.incidentType,
            incidentCategory: formData.incidentCategory,
            damageInflicted: damageInflictedArray,
            personDamage: personDamage, // Will be null if no person damage
            propertyDamage: propertyDamage, // Will be null if no property damage
            financialLoss: financialLoss, // Will be null if no financial loss
            brandDamage: brandDamage, // Will be null if no brand damage
            description: formData.description,
            modusOperandi: formData.modusOperandi,
            actionsTaken: actionsTakenArray,
            executedBy: formData.executedBy,
            suspects: suspects,
            mainCause: formData.mainCause,
            expectedSupport: formData.expectedSupport,
            reportedBy: user._id
        };

    };

    // ============================================
    // HANDLE FORM SUBMISSION
    // ============================================
    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setSubmitting(true);
        setError('');
        setSuccess('');

        try {
            const submitData = prepareSubmitData();
            let response;

            if (isEditMode) {
                await api.put(`/incidents/${id}`, submitData);
                setSuccess('Incident updated successfully');
            } else {
                // Create new incident
                response = await api.post('/incidents', submitData);
                setSuccess('Incident reported successfully');

                // AUTO-INITIALIZE WORKFLOW for new incidents
                if (response.data && response.data._id) {
                    try {
                        console.log('Initializing workflow for new incident:', response.data._id);
                        await api.post(`/workflow/documents/Incident/${response.data._id}/initialize`, {});
                        console.log('✅ Workflow initialized successfully');
                    } catch (workflowError) {
                        // Log but don't block navigation
                        console.error('⚠️ Failed to initialize workflow:', workflowError.response?.data?.message || workflowError.message);
                    }
                }
            }

            // Navigate back to list after delay
            setTimeout(() => {
                navigate('/incidents', { replace: true });
            }, 1500);

        } catch (error) {
            console.error('Submit error:', error);
            setError(error.response?.data?.error || 'Failed to save incident');
        } finally {
            setSubmitting(false);
        }
    };

    // ============================================
    // RENDER LOADING STATE
    // ============================================
    if (loading || userLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
                <Typography sx={{ ml: 2 }}>
                    {userLoading ? 'Loading user profile...' : 'Loading form data...'}
                </Typography>
            </Box>
        );
    }

    // ============================================
    // MAIN RENDER
    // ============================================
    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box>
                {/* Header with Workflow Status */}
                <Paper sx={{ p: 3, mb: 3, bgcolor: '#f8f9fa' }}>
                    <Grid container alignItems="center" justifyContent="space-between">
                        <Grid item>
                            <Typography variant="h4" gutterBottom>
                                {isEditMode ? 'Edit Incident' : 'Report New Incident'}
                            </Typography>
                            <Typography variant="subtitle1" color="textSecondary">
                                Please fill all required fields marked with *
                            </Typography>
                        </Grid>

                        {/* Workflow Section - Only for existing incidents */}
                        {isEditMode && (
                            <Grid item>
                                <Box display="flex" alignItems="center" gap={2}>
                                    <WorkflowActions
                                        documentId={id}
                                        documentType="Incident"
                                        onActionPerformed={handleWorkflowAction}
                                        navigate={'/incidents'}
                                    />
                                </Box>
                            </Grid>
                        )}
                    </Grid>
                </Paper>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
                        {success}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <Paper sx={{ p: 4 }}>
                        {/* SECTION 1: DATE AND TIME */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                            1. Date and Time of Report
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <DatePicker
                                    label="Date of Report *"
                                    value={formData.reportDate}
                                    onChange={handleDateChange}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            required: true
                                        }
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TimePicker
                                    label="Time of Report *"
                                    value={formData.reportTime}
                                    onChange={handleTimeChange}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            required: true
                                        }
                                    }}
                                />
                            </Grid>
                        </Grid>

                        {/* SECTION 2: ORGANIZATION */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            2. Organization Information
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth required>
                                    <InputLabel>Name of Organization</InputLabel>
                                    <Select
                                        name="organization"
                                        value={formData.organization}
                                        onChange={handleChange}
                                        label="Name of Organization *"
                                    >
                                        <MenuItem value="">
                                            <em>Select Organization</em>
                                        </MenuItem>
                                        {organizations.map(org => (
                                            <MenuItem key={org._id} value={org._id}>
                                                {org.name} {org.code ? `(${org.code})` : ''}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth required>
                                    <InputLabel>Sector</InputLabel>
                                    <Select
                                        name="sector"
                                        value={formData.sector}
                                        onChange={handleChange}
                                        label="Sector *"
                                    >
                                        <MenuItem value="">
                                            <em>Select Sector</em>
                                        </MenuItem>
                                        {sectors.map(sector => (
                                            <MenuItem key={sector._id} value={sector._id}>
                                                {sector.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                        </Grid>

                        {/* SECTION 3: INCIDENT ADDRESS */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            3. Incident Address
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth required>
                                    <InputLabel>Region</InputLabel>
                                    <Select
                                        name="region"
                                        value={formData.region}
                                        onChange={handleChange}
                                        label="Region *"
                                    >
                                        <MenuItem value="">
                                            <em>Select Region</em>
                                        </MenuItem>
                                        {regions.map(region => (
                                            <MenuItem key={region._id} value={region._id}>
                                                {region.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Sub City / Zone</InputLabel>
                                    <Select
                                        name="subCity"
                                        value={formData.subCity}
                                        onChange={handleChange}
                                        label="Sub City / Zone"
                                        disabled={!formData.region}
                                    >
                                        <MenuItem value="">
                                            <em>Select Sub City</em>
                                        </MenuItem>
                                        {subCities.map(city => (
                                            <MenuItem key={city._id} value={city._id}>
                                                {city.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Wereda / District</InputLabel>
                                    <Select
                                        name="district"
                                        value={formData.district}
                                        onChange={handleChange}
                                        label="Wereda / District"
                                        disabled={!formData.subCity}
                                    >
                                        <MenuItem value="">
                                            <em>Select District</em>
                                        </MenuItem>
                                        {districts.map(district => (
                                            <MenuItem key={district._id} value={district._id}>
                                                {district.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Town</InputLabel>
                                    <Select
                                        name="town"
                                        value={formData.town}
                                        onChange={handleChange}
                                        label="Town"
                                        disabled={!formData.district}
                                    >
                                        <MenuItem value="">
                                            <em>Select Town</em>
                                        </MenuItem>
                                        {towns.map(town => (
                                            <MenuItem key={town._id} value={town._id}>
                                                {town.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    name="specificArea"
                                    label="Specific Area"
                                    value={formData.specificArea}
                                    onChange={handleChange}
                                    multiline
                                    rows={2}
                                    placeholder="Enter specific location details..."
                                />
                            </Grid>
                        </Grid>

                        {/* SECTION 4: INCIDENT TYPE */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            4. Type of Incident
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <FormControl component="fieldset" required>
                            <RadioGroup
                                row
                                name="incidentType"
                                value={formData.incidentType}
                                onChange={handleChange}
                            >
                                <FormControlLabel value="manmade" control={<Radio />} label="A. Manmade" />
                                <FormControlLabel value="accident" control={<Radio />} label="B. Accident" />
                            </RadioGroup>
                        </FormControl>

                        {/* SECTION 5: INCIDENT CATEGORY */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            5. Incident Category
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <FormControl component="fieldset" required>
                            <RadioGroup
                                name="incidentCategory"
                                value={formData.incidentCategory}
                                onChange={handleChange}
                            >
                                <FormControlLabel value="physical_security" control={<Radio />} label="A. Physical Security Incident" />
                                <FormControlLabel value="personnel_internal_security" control={<Radio />} label="B. Personnel Internal Security Incident" />
                                <FormControlLabel value="information_cyber_security" control={<Radio />} label="C. Information and Cyber Security Incident" />
                                <FormControlLabel value="emergency_safety" control={<Radio />} label="D. Emergency and Safety Incident" />
                                <FormControlLabel value="asset_logistics_security" control={<Radio />} label="E. Asset and Logistics Security Incident" />
                            </RadioGroup>
                        </FormControl>

                        {/* SECTION 6: DAMAGE INFLICTED */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            6. Damage Inflicted
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <FormGroup>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="damageInflicted.person"
                                                checked={formData.damageInflicted.person}
                                                onChange={handleChange}
                                            />
                                        }
                                        label="A. Damage caused to person"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="damageInflicted.property"
                                                checked={formData.damageInflicted.property}
                                                onChange={handleChange}
                                            />
                                        }
                                        label="B. Damage caused to property"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="damageInflicted.financial"
                                                checked={formData.damageInflicted.financial}
                                                onChange={handleChange}
                                            />
                                        }
                                        label="C. Damage caused to money / financial loss"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="damageInflicted.brand"
                                                checked={formData.damageInflicted.brand}
                                                onChange={handleChange}
                                            />
                                        }
                                        label="D. Damage to brand/innovation/documents"
                                    />
                                </Grid>
                            </Grid>
                        </FormGroup>

                        {/* SECTION 6.1: PERSON DAMAGE DETAILS */}
                        {formData.damageInflicted.person && (
                            <Box sx={{ mt: 3, p: 3, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                                    6.1 Person Damage Details
                                </Typography>

                                <FormControl component="fieldset" sx={{ mb: 2 }}>
                                    <FormLabel component="legend">Type of Person Damage</FormLabel>
                                    <RadioGroup
                                        row
                                        name="personDamageType"
                                        value={formData.personDamageType}
                                        onChange={handleChange}
                                    >
                                        <FormControlLabel value="death" control={<Radio />} label="A. Death" />
                                        <FormControlLabel value="bodily Injured" control={<Radio />} label="B. Bodily Injured" />
                                        <FormControlLabel value="minor" control={<Radio />} label="C. Minor" />
                                    </RadioGroup>
                                </FormControl>

                                <Grid container spacing={3}>
                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            fullWidth
                                            name="deathCount"
                                            label="Number of Deaths"
                                            type="number"
                                            value={formData.deathCount}
                                            onChange={handleChange}
                                            InputProps={{ inputProps: { min: 0 } }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <TextField
                                            fullWidth
                                            name="injuredCount"
                                            label="Number of Injured"
                                            type="number"
                                            value={formData.injuredCount}
                                            onChange={handleChange}
                                            InputProps={{ inputProps: { min: 0 } }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    name="noneVictim"
                                                    checked={formData.noneVictim}
                                                    onChange={handleChange}
                                                />
                                            }
                                            label="No Victims"
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                        )}

                        {/* SECTION 6.3: PROPERTY DAMAGE */}
                        {formData.damageInflicted.property && (
                            <Box sx={{ mt: 3, p: 3, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                                    6.3 Property Damage
                                </Typography>
                                <Grid container spacing={3}>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            name="estimatedPropertyDamage"
                                            label="Estimated Property Damage"
                                            type="number"
                                            value={formData.estimatedPropertyDamage}
                                            onChange={handleChange}
                                            InputProps={{ inputProps: { min: 0 } }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            name="propertyDamageCost"
                                            label="Cost"
                                            type="number"
                                            value={formData.propertyDamageCost}
                                            onChange={handleChange}
                                            InputProps={{ inputProps: { min: 0 } }}
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                        )}

                        {/* SECTION 6.4: FINANCIAL LOSS */}
                        {formData.damageInflicted.financial && (
                            <Box sx={{ mt: 3, p: 3, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                                    6.4 Financial Loss
                                </Typography>
                                <TextField
                                    fullWidth
                                    name="financialLossAmount"
                                    label="Amount of Financial Loss"
                                    type="number"
                                    value={formData.financialLossAmount}
                                    onChange={handleChange}
                                    InputProps={{ inputProps: { min: 0 } }}
                                />
                            </Box>
                        )}

                        {/* SECTION 6.5: BRAND DAMAGE */}
                        {formData.damageInflicted.brand && (
                            <Box sx={{ mt: 3, p: 3, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                                    6.5 Brand/Innovation Damage
                                </Typography>
                                <Grid container spacing={3}>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            name="brandDamageDescription"
                                            label="Description of Damage"
                                            multiline
                                            rows={3}
                                            value={formData.brandDamageDescription}
                                            onChange={handleChange}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            name="brandDamageCost"
                                            label="Estimated Cost"
                                            type="number"
                                            value={formData.brandDamageCost}
                                            onChange={handleChange}
                                            InputProps={{ inputProps: { min: 0 } }}
                                        />
                                    </Grid>
                                </Grid>
                            </Box>
                        )}

                        {/* SECTION 7: INCIDENT DESCRIPTION */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            7. Incident Description
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    required
                                    name="description"
                                    label="Description of the incident"
                                    multiline
                                    rows={4}
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe what happened in detail..."
                                />
                            </Grid>
                            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                                8. Additional Details
                            </Typography>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    name="modusOperandi"
                                    label="Additional Details"
                                    multiline
                                    rows={3}
                                    value={formData.modusOperandi}
                                    onChange={handleChange}
                                    placeholder="How did it happen? Any additional details..."
                                />
                            </Grid>
                        </Grid>

                        {/* SECTION 8: ACTIONS TAKEN */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            9. Actions Taken
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <FormGroup>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="actionsTaken.legal"
                                                checked={formData.actionsTaken.legal}
                                                onChange={handleChange}
                                            />
                                        }
                                        label="A. Legal Action"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="actionsTaken.administrative"
                                                checked={formData.actionsTaken.administrative}
                                                onChange={handleChange}
                                            />
                                        }
                                        label="B. Administrative Action"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="actionsTaken.none"
                                                checked={formData.actionsTaken.none}
                                                onChange={handleChange}
                                            />
                                        }
                                        label="C. None"
                                    />
                                </Grid>
                            </Grid>
                        </FormGroup>

                        {/* SECTION 9: ACTION EXECUTED BY */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            10. Action Executed By
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <FormControl component="fieldset">
                            <RadioGroup
                                row
                                name="executedBy"
                                value={formData.executedBy}
                                onChange={handleChange}
                            >
                                <FormControlLabel value="internal" control={<Radio />} label="A. Internal Staff" />
                                <FormControlLabel value="external" control={<Radio />} label="B. Outside Person" />
                            </RadioGroup>
                        </FormControl>

                        {/* SECTION 10: SUSPECT INFORMATION */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            11. Suspect Information
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    name="suspects.arrestedCount"  // ✅ Use nested path
                                    label="Number of Arrested Suspects"
                                    type="number"
                                    value={formData.suspects?.arrestedCount ?? ''}
                                    onChange={handleChange}
                                    InputProps={{ inputProps: { min: 0 } }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    name="suspects.escapedCount"  // ✅ Use nested path
                                    label="Number of Escaped Suspects"
                                    type="number"
                                    value={formData.suspects?.escapedCount ?? ''}
                                    onChange={handleChange}
                                    InputProps={{ inputProps: { min: 0 } }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            name="suspects.noneSuspect"  // ✅ Use nested path
                                            checked={formData.suspects?.noneSuspect ?? false}
                                            onChange={handleChange}
                                        />
                                    }
                                    label="No Suspects"
                                />
                            </Grid>
                        </Grid>

                        {/* Optional: Add logic to disable counts when "No Suspects" is checked */}
                        {formData.suspects?.noneSuspect && (
                            <Alert severity="info" sx={{ mt: 2 }}>
                                "No Suspects" is checked. Arrested and escaped counts will be ignored.
                            </Alert>
                        )}

                        {/* SECTION 11: MAIN CAUSE */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            12. Main Cause
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <TextField
                            fullWidth
                            name="mainCause"
                            label="Main Cause of the Incident"
                            value={formData.mainCause}
                            onChange={handleChange}
                            placeholder="What was the main cause?"
                        />

                        {/* SECTION 12: EXPECTED SUPPORT */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            13. Expected Support
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <TextField
                            fullWidth
                            name="expectedSupport"
                            label="Type of Support Expected"
                            value={formData.expectedSupport}
                            onChange={handleChange}
                            placeholder="What support is expected?"
                        />

                        {/* SECTION 13: REPORTED BY WITH SIGNATURE */}
                        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold', mt: 4 }}>
                            15. Reported By
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    name="reportedByName"
                                    label="Full Name *"
                                    value={formData.reportedByName}
                                    onChange={handleChange}
                                    disabled={true}
                                    required
                                    helperText="Auto-filled from your profile"
                                    InputProps={{
                                        readOnly: true,
                                        sx: { bgcolor: '#f5f5f5' }
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    name="reportedByDate"
                                    label="Date *"
                                    type="date"
                                    value={formData.reportedByDate}
                                    onChange={handleChange}
                                    required
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    disabled={!isEditMode}
                                    InputProps={{
                                        readOnly: !isEditMode,
                                        sx: !isEditMode ? { bgcolor: '#f5f5f5' } : {}
                                    }}
                                />
                            </Grid>

                        </Grid>

                        {/* FORM ACTIONS */}
                        <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                            <Button
                                variant="outlined"
                                startIcon={<CancelIcon />}
                                onClick={() => navigate('/incidents')}
                                disabled={submitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="contained"
                                startIcon={<SaveIcon />}
                                disabled={submitting}
                            >
                                {submitting ? 'Saving...' : (isEditMode ? 'Update Incident' : 'Submit Report')}
                            </Button>
                        </Box>
                    </Paper>
                </form>
            </Box>
        </LocalizationProvider>
    );
};

export default IncidentForm;