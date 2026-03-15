

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Chip,
  Divider,
  useTheme,
  useMediaQuery,
  Fab,
  Zoom,
  AppBar,
  Toolbar,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Breadcrumbs,
  Link,
  Card,
  CardContent,
  Alert,
  AlertTitle,
  Skeleton
} from '@mui/material';
import {
  Menu as MenuIcon,
  Print as PrintIcon,
  ArrowUpward as ArrowUpwardIcon,
} from '@mui/icons-material';

// Constants - Text only, no icons
const SECTIONS = [
  { id: 'getting-started', title: '1. GETTING STARTED' },
  { id: 'login-profile', title: '2. LOGIN & PROFILE' },
  { id: 'incident-management', title: '3. INCIDENTS' },
  { id: 'user-role', title: '4. USERS & ROLES' },
  { id: 'workflow', title: '5. WORKFLOW' },
  { id: 'lookups', title: '6. LOOKUPS' },
  { id: 'reports', title: '7. REPORTS' },
  { id: 'menu-management', title: '8. MENU MANAGEMENT' }
];

// Content components - PURE TEXT, NO ICONS WHATSOEVER
const SectionContent = {
  'getting-started': () => (
    <>
      <Typography variant="h6" gutterBottom sx={{ mt: 2, fontWeight: 'bold' }}>
        SYSTEM REQUIREMENTS
      </Typography>
      <Box component="ul" sx={{ pl: 3 }}>
        <li>Modern web browser (Chrome, Firefox, Edge)</li>
        <li>Stable internet connection</li>
        <li>Valid login credentials</li>
      </Box>
    </>
  ),

  'login-profile': () => (
    <>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        2.1 HOW TO LOGIN
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
        <Typography sx={{ mb: 1 }}>1. Open your web browser and go to [Your System URL]</Typography>
        <Typography sx={{ mb: 1 }}>2. Enter your Username</Typography>
        <Typography sx={{ mb: 1 }}>3. Enter your Password</Typography>
        <Typography sx={{ mb: 1 }}>4. Click the "Sign in" button</Typography>
      </Paper>

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 3 }}>
        2.2 HOW TO CHANGE PASSWORD
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
        <Typography sx={{ mb: 1 }}>1. Click on your Profile Icon (top-right corner)</Typography>
        <Typography sx={{ mb: 1 }}>2. Select "Profile" from dropdown menu</Typography>
        <Typography sx={{ mb: 1 }}>3. Click the change Password</Typography>
        <Typography sx={{ mb: 1 }}>4. Enter your Current Password</Typography>
        <Typography sx={{ mb: 1 }}>5. Enter your New Password</Typography>
        <Typography sx={{ mb: 1 }}>6. Confirm your New Password</Typography>
        <Typography sx={{ mb: 1 }}>7. Click "Save" or "Update"</Typography>
      </Paper>

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 3 }}>
        2.3 HOW TO LOGOUT
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
        <Typography sx={{ mb: 1 }}>1. Click on your Profile Icon (top-right corner)</Typography>
        <Typography sx={{ mb: 1 }}>2. Select "logout" from dropdown menu</Typography>
        <Typography sx={{ mb: 1 }}>3. Click the logout</Typography>
      </Paper>
    </>
  ),

  'incident-management': () => (
    <>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        3.1 VIEW INCIDENT LIST
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
        <Typography sx={{ mb: 1 }}>1. Click on "Incident List" from menu</Typography>
        <Typography sx={{ mb: 1 }}>2. View all incidents in table format</Typography>
        <Typography sx={{ mb: 1 }}>3. Use filters to search</Typography>
      </Paper>

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 3 }}>
        3.2 CREATE NEW INCIDENT
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
        <Typography sx={{ mb: 1 }}>1. Click "Incident List" → "Create New Incident"</Typography>
        <Typography sx={{ mb: 1 }}>2. Fill in all required fields</Typography>
        <Typography sx={{ mb: 1 }}>3. Click "Submit" button</Typography>
      </Paper>

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 3 }}>
        3.3 VIEW/EDIT INCIDENT DETAILS
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
        <Typography sx={{ mb: 1 }}>1. From Incident List, click on any Incident ID</Typography>
        <Typography sx={{ mb: 1 }}>2. View complete incident details</Typography>
        <Typography sx={{ mb: 1 }}>3. To edit, click "Edit" button</Typography>
        <Typography sx={{ mb: 1 }}>4. Update necessary information</Typography>
        <Typography sx={{ mb: 1 }}>5. Click "Save" or "Update"</Typography>
      </Paper>
    </>
  ),

  'user-role': () => (
    <>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        4.1 USER MANAGEMENT
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        How to Add New User:
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#e7f3ff', borderLeft: '4px solid #2196f3' }}>
        <Typography sx={{ mb: 1 }}>• Go to "User Management"</Typography>
        <Typography sx={{ mb: 1 }}>• Click "Add New User"</Typography>
        <Typography sx={{ mb: 1 }}>• Fill all user details</Typography>
        <Typography sx={{ mb: 1 }}>• Click "Create User"</Typography>
      </Paper>

      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        How to Edit User:
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#e7f3ff', borderLeft: '4px solid #2196f3' }}>
        <Typography sx={{ mb: 1 }}>• Find user in list</Typography>
        <Typography sx={{ mb: 1 }}>• Click "Edit" icon</Typography>
        <Typography sx={{ mb: 1 }}>• Update information</Typography>
        <Typography sx={{ mb: 1 }}>• Click "Save"</Typography>
      </Paper>

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 3 }}>
        4.2 ROLE MANAGEMENT
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        How to Create New Role:
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#e7f3ff', borderLeft: '4px solid #2196f3' }}>
        <Typography sx={{ mb: 1 }}>• Go to "Role Management"</Typography>
        <Typography sx={{ mb: 1 }}>• Click "Create New Role"</Typography>
        <Typography sx={{ mb: 1 }}>• Fill all user details</Typography>
        <Typography sx={{ mb: 1 }}>• Click "Save Role"</Typography>
      </Paper>
    </>
  ),

  'workflow': () => (
    <>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        5.1 CREATE WORKFLOW
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
        <Typography sx={{ mb: 1 }}>1. Navigate to "Workflow Management"</Typography>
        <Typography sx={{ mb: 1 }}>2. Click "Create Workflow"</Typography>
        <Typography sx={{ mb: 1 }}>3. Define workflow</Typography>
        <Typography sx={{ mb: 1 }}>4. Add workflow steps</Typography>
        <Typography sx={{ mb: 1 }}>5. Click "Save Workflow"</Typography>
      </Paper>
    </>
  ),

  'lookups': () => (
    <>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        6.1 MANAGE LOOKUP TABLES
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        How to Add Lookup Value:
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#e7f3ff', borderLeft: '4px solid #2196f3' }}>
        <Typography sx={{ mb: 1 }}>1. Go to "Lookup Management"</Typography>
        <Typography sx={{ mb: 1 }}>2. Select table category</Typography>
        <Typography sx={{ mb: 1 }}>3. Click "Add New"</Typography>
        <Typography sx={{ mb: 1 }}>4. Enter Value and Description</Typography>
        <Typography sx={{ mb: 1 }}>5. Click "Save"</Typography>
      </Paper>

      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        How to Edit/Delete:
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#fff4e5', borderLeft: '4px solid #ff9800' }}>
        <Typography sx={{ mb: 1 }}>1. Find value in list</Typography>
        <Typography sx={{ mb: 1 }}>2. Click "Edit" or "Delete"</Typography>
        <Typography sx={{ mb: 1 }}>3. Confirm action</Typography>
      </Paper>
    </>
  ),

  'reports': () => (
    <>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        7.1 VIEW DASHBOARD
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
        <Typography sx={{ mb: 1 }}>1. Click "Dashboard" from main menu</Typography>
        <Typography sx={{ mb: 1 }}>2. View summary cards:</Typography>
        <Typography sx={{ mb: 1, pl: 2 }}>• Total Incidents</Typography>
        <Typography sx={{ mb: 1, pl: 2 }}>• Open Incident</Typography>
        <Typography sx={{ mb: 1 }}>3. Click on charts for details</Typography>
        <Typography sx={{ mb: 1 }}>4. Use date filter to change view</Typography>
      </Paper>

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 3 }}>
        7.2 GENERATE REPORTS
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
        <Typography sx={{ mb: 1 }}>1. Go to "Reports" section</Typography>
        <Typography sx={{ mb: 1 }}>2. Set date range</Typography>
        <Typography sx={{ mb: 1 }}>3. Select filters</Typography>
        <Typography sx={{ mb: 1, fontWeight: 'bold', mt: 2 }}>Export Options:</Typography>
        <Typography sx={{ mb: 1, pl: 2 }}>• PDF format</Typography>
        <Typography sx={{ mb: 1, pl: 2 }}>• Excel format</Typography>
        <Typography sx={{ mb: 1, pl: 2 }}>• Print</Typography>
      </Paper>
    </>
  ),

  'menu-management': () => (
    <>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        8.1 MENU MANAGEMENT
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', mt: 2 }}>
        How to Add New Menu:
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#e7f3ff', borderLeft: '4px solid #2196f3' }}>
        <Typography sx={{ mb: 1 }}>1. Go to "Menu Management"</Typography>
        <Typography sx={{ mb: 1 }}>2. Click "Add New Menu"</Typography>
        <Typography sx={{ mb: 1 }}>3. Fill all menu details</Typography>
        <Typography sx={{ mb: 1 }}>4. Click "Create Menu"</Typography>
      </Paper>
    </>
  )
};

// Section Card Component - No icons
const SectionCard = ({ id, title, children }) => (
  <Card id={id} sx={{ mb: 4, scrollMarginTop: 80 }}>
    <CardContent>
      <Typography variant="h5" gutterBottom color="primary" sx={{ fontWeight: 'bold' }}>
        {title}
      </Typography>
      <Divider sx={{ mb: 2 }} />
      {children}
    </CardContent>
  </Card>
);

// Main Component
const HelpPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('getting-started');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate loading state
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Handle scroll for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Intersection Observer for active section
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.5, rootMargin: '-80px 0px 0px 0px' }
    );

    SECTIONS.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    if (isMobile) {
      setMobileOpen(false);
    }
  }, [isMobile]);

  const handleDrawerToggle = useCallback(() => {
    setMobileOpen(prev => !prev);
  }, []);

  /**
   * PRINT HANDLER - Shows only the main content, no icons
   */
  const handlePrint = useCallback(() => {
    // Get the printable content
    const printContent = document.getElementById('print-area');
    
    if (printContent) {
      // Create a new window for printing
      const printWindow = window.open('', '_blank');
      
      // Write the printable content with clean, text-only styling
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>User Manual - Incident Management System</title>
            <style>
              /* Print-specific styles - TEXT ONLY */
              body {
                font-family: Arial, Helvetica, sans-serif;
                line-height: 1.5;
                color: #000000;
                max-width: 1100px;
                margin: 0 auto;
                padding: 30px 20px;
              }
              h1 {
                font-size: 28px;
                color: #1a4d8c;
                margin-top: 30px;
                margin-bottom: 15px;
                border-bottom: 2px solid #1a4d8c;
                padding-bottom: 8px;
                font-weight: bold;
              }
              h2 {
                font-size: 22px;
                color: #1a4d8c;
                margin-top: 25px;
                margin-bottom: 12px;
                font-weight: bold;
              }
              h3 {
                font-size: 18px;
                color: #333333;
                margin-top: 20px;
                margin-bottom: 10px;
                font-weight: bold;
              }
              h4 {
                font-size: 16px;
                color: #333333;
                margin-top: 15px;
                margin-bottom: 8px;
                font-weight: bold;
              }
              p {
                margin: 8px 0;
                font-size: 14px;
              }
              ul, ol {
                margin: 10px 0 15px 20px;
                padding-left: 20px;
              }
              li {
                margin: 5px 0;
                font-size: 14px;
              }
              .section {
                margin-bottom: 35px;
                page-break-inside: avoid;
              }
              .step-box {
                background-color: #f8f9fa;
                padding: 15px 20px;
                margin-bottom: 20px;
                border: 1px solid #dddddd;
                border-radius: 4px;
              }
              .info-box {
                background-color: #f0f7ff;
                padding: 15px 20px;
                margin-bottom: 20px;
                border-left: 4px solid #2196f3;
                border-top: 1px solid #dddddd;
                border-right: 1px solid #dddddd;
                border-bottom: 1px solid #dddddd;
              }
              .warning-box {
                background-color: #fff9f0;
                padding: 15px 20px;
                margin-bottom: 20px;
                border-left: 4px solid #ff9800;
                border-top: 1px solid #dddddd;
                border-right: 1px solid #dddddd;
                border-bottom: 1px solid #dddddd;
              }
              .footer {
                margin-top: 40px;
                padding: 20px;
                text-align: center;
                border-top: 2px solid #dddddd;
                font-size: 12px;
                color: #666666;
              }
              hr {
                margin: 20px 0;
                border: none;
                border-top: 1px solid #dddddd;
              }
              .no-print {
                display: none;
              }
              @media print {
                body { print-color-adjust: exact; }
                .section { break-inside: avoid; }
              }
            </style>
          </head>
          <body>
            <div id="printable-content">
              ${printContent.innerHTML}
            </div>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                };
              };
            </script>
          </body>
        </html>
      `);
      
      printWindow.document.close();
    }
  }, []);

  // Memoized drawer content - Text only navigation
  const drawerContent = useMemo(() => (
    <Box sx={{ width: 280 }}>
      <Toolbar sx={{ bgcolor: 'primary.main', color: 'white' }}>
        <Typography variant="h6">SECTIONS</Typography>
      </Toolbar>
      <List>
        {SECTIONS.map((section) => (
          <ListItem key={section.id} disablePadding>
            <ListItemButton
              selected={activeSection === section.id}
              onClick={() => scrollToSection(section.id)}
              sx={{
                '&.Mui-selected': {
                  bgcolor: 'primary.light',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'primary.light' }
                },
              }}
            >
              <ListItemText primary={section.title} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  ), [activeSection, scrollToSection]);

  // Loading skeleton
  if (isLoading) {
    return (
      <Box sx={{ p: 4 }}>
        <Skeleton variant="rectangular" height={60} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={200} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={400} />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh' }}>
      {/* App Bar - Hidden in print */}
      <AppBar position="sticky" color="primary" elevation={2} className="no-print">
        <Toolbar>
          {isMobile && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
              aria-label="open drawer"
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            User Manual - Incident Management System
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer - Hidden in print */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280 },
        }}
        className="no-print"
      >
        {drawerContent}
      </Drawer>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Breadcrumbs - Hidden in print */}
        <Paper sx={{ p: 2, mb: 3 }} className="no-print">
          <Breadcrumbs>
            <Link underline="hover" color="inherit" href="#">Home</Link>
            <Typography color="text.primary">User Manual</Typography>
          </Breadcrumbs>
        </Paper>

        {/* Desktop Navigation Chips - Text only, hidden in print */}
        {!isMobile && (
          <Paper sx={{ p: 2, mb: 3, display: 'flex', flexWrap: 'wrap', gap: 1 }} className="no-print">
            {SECTIONS.map((section) => (
              <Chip
                key={section.id}
                label={section.title}
                onClick={() => scrollToSection(section.id)}
                color={activeSection === section.id ? 'primary' : 'default'}
                variant={activeSection === section.id ? 'filled' : 'outlined'}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Paper>
        )}

        {/* Printable Content - PURE TEXT, NO ICONS */}
        <Box id="print-area" sx={{ flex: 1 }}>
          {SECTIONS.map(({ id, title }) => (
            <SectionCard key={id} id={id} title={title}>
              {SectionContent[id]()}
            </SectionCard>
          ))}

          {/* Footer */}
          <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'grey.100' }}>
            <Typography variant="body2" color="text.secondary">
              © 2024 Incident Management System. All rights reserved.
            </Typography>
          </Paper>
        </Box>
      </Container>

      {/* Floating Action Buttons - Hidden in print */}
      <Zoom in={showBackToTop}>
        <Fab
          color="primary"
          size="medium"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          sx={{ position: 'fixed', bottom: 30, right: 30 }}
          aria-label="back to top"
          className="no-print"
        >
          <ArrowUpwardIcon />
        </Fab>
      </Zoom>

      <Zoom in={!showBackToTop}>
        <Fab
          color="secondary"
          size="medium"
          onClick={handlePrint}
          sx={{ position: 'fixed', bottom: 30, right: 30 }}
          aria-label="print"
          className="no-print"
        >
          <PrintIcon />
        </Fab>
      </Zoom>
    </Box>
  );
};

export default React.memo(HelpPage);