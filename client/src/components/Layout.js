
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, List, Typography, Divider,
  IconButton, ListItemButton, ListItemIcon, ListItemText,
  Avatar, Menu, MenuItem, Badge, useTheme, useMediaQuery,
  Tooltip, Paper, InputBase, alpha, CircularProgress
} from '@mui/material';

import {
  Menu as MenuIcon,
  Dashboard,
  People,
  Settings,
  Assessment,
  Logout,
  Person,
  Translate,
  List as ListIcon,
  Add as AddIcon,
  ChevronLeft,
  ChevronRight,
  Search,
  Security,
  Help,
  ShoppingCart,
  Inventory,
  Receipt,
  BarChart,
  Folder,
  Description,
  Lock,
  Assignment as AssignmentIcon
} from '@mui/icons-material';

import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../services/api';

const drawerWidth = 280;
const collapsedDrawerWidth = 80;

// Icon mapping
const iconMap = {
  DashboardIcon: Dashboard,
  PeopleIcon: People,
  SettingsIcon: Settings,
  AssessmentIcon: Assessment,
  SecurityIcon: Security,
  ListIcon: ListIcon,
  AddIcon: AddIcon,
  HelpIcon: Help,
  ShoppingCartIcon: ShoppingCart,
  InventoryIcon: Inventory,
  ReceiptIcon: Receipt,
  BarChartIcon: BarChart,
  FolderIcon: Folder,
  DescriptionIcon: Description,
  LockIcon: Lock,
  MenuIcon: MenuIcon,
  PersonIcon: Person,
  AssignmentIcon: AssignmentIcon,
  Dashboard: Dashboard,
  People: People,
  Settings: Settings,
  Assessment: Assessment,
  Security: Security,
  List: ListIcon,
  Add: AddIcon,
  Help: Help,
  ShoppingCart: ShoppingCart,
  Inventory: Inventory,
  Receipt: Receipt,
  BarChart: BarChart,
  Folder: Folder,
  Description: Description,
  Lock: Lock,
  Menu: MenuIcon,
  Person: Person,
  Assignment: AssignmentIcon,
};

const getIconComponent = (iconName) => {
  if (!iconName) return Dashboard;
  return iconMap[iconName] || Dashboard;
};

const Layout = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { user, logout } = useAuth();
  const { t, languages, currentLanguage, changeLanguage } = useLanguage();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerCollapsed, setDrawerCollapsed] = useState(false);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get menu IDs directly from user role
  const getAssignedMenuIds = useCallback(() => {
    if (!user?.role) return [];

    // If role is an object with menus array
    if (typeof user.role === 'object' && user.role.menus) {
      console.log('Found menus in role object:', user.role.menus);
      return user.role.menus;
    }

    // If role is an object with _id but menus in a different location
    if (typeof user.role === 'object' && user.role._id) {
      console.log('Role is object with ID only');
      return [];
    }

    // If role is a string (admin)
    if (typeof user.role === 'string') {
      console.log('Role is string - admin user');
      return null; // null means show all menus
    }

    return [];
  }, [user]);

  /** =========================
   *  Fetch all menus from API
   * ========================== */
  useEffect(() => {
    const fetchMenus = async () => {
      try {
        setLoading(true);

        const res = await api.get('/menus');

        let menuData = [];
        if (res.data && res.data.success) {
          menuData = res.data.data || [];
        } else if (Array.isArray(res.data)) {
          menuData = res.data;
        } else if (res.data && Array.isArray(res.data.data)) {
          menuData = res.data.data;
        }

        const activeMenus = menuData.filter(menu => menu.isActive !== false);
        setMenus(activeMenus);
      } catch (error) {
        console.error('Error fetching menus:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMenus();
  }, []);

  /** =========================
   *  Filter menus by user's role
   * ========================== */
  const filteredMenusByRole = useMemo(() => {
    console.log('Filtering menus...');
    console.log('User:', user?.email);
    console.log('User role:', user?.role);

    if (!menus.length) return [];

    const assignedIds = getAssignedMenuIds();
    console.log('Assigned menu IDs:', assignedIds);

    // If assignedIds is null, show all menus (admin)
    if (assignedIds === null) {
      console.log('Admin user - showing all menus');
      return menus;
    }

    // If no assigned IDs, show nothing
    if (!assignedIds || assignedIds.length === 0) {
      console.log('No assigned menus');
      return [];
    }

    // Filter menus by assigned IDs
    const filtered = menus.filter(menu => assignedIds.includes(menu._id));
    console.log('Filtered menus:', filtered.map(m => m.name));

    return filtered;
  }, [menus, user, getAssignedMenuIds]);

  /** =========================
   *  Group menus by their group property
   * ========================== */
  const navigationGroups = useMemo(() => {
    if (!filteredMenusByRole || filteredMenusByRole.length === 0) {
      return [];
    }

    const groupsMap = {};

    filteredMenusByRole.forEach(menu => {
      const group = menu.group || 'MAIN';
      if (!groupsMap[group]) {
        groupsMap[group] = [];
      }

      groupsMap[group].push({
        id: menu._id,
        text: menu.name,
        path: menu.path,
        iconName: menu.icon,
        badge: null
      });
    });

    return Object.keys(groupsMap).map(groupTitle => ({
      title: groupTitle === 'MAIN' ? 'Main Menu' : groupTitle,
      items: groupsMap[groupTitle]
    }));
  }, [filteredMenusByRole]);

  /** =========================
   *  Apply search filter
   * ========================== */
  const visibleGroups = useMemo(() => {
    if (!searchQuery) return navigationGroups;

    const query = searchQuery.toLowerCase();
    return navigationGroups
      .map(group => ({
        ...group,
        items: group.items.filter(item =>
          item.text.toLowerCase().includes(query)
        )
      }))
      .filter(group => group.items.length > 0);
  }, [navigationGroups, searchQuery]);

  /** =========================
   *  Get role name for display
   * ========================== */
  const getRoleName = useCallback(() => {
    if (!user?.role) return 'User';

    if (typeof user.role === 'object' && user.role.name) {
      return user.role.name;
    }

    if (typeof user.role === 'string') {
      return 'Administrator';
    }

    return 'User';
  }, [user]);

  /** =========================
   *  Handlers
   * ========================== */
  const handleDrawerToggle = () => {
    if (isMobile) setMobileOpen(prev => !prev);
    else setDrawerCollapsed(prev => !prev);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const openProfileMenu = (e) => setProfileAnchor(e.currentTarget);
  const closeProfileMenu = () => setProfileAnchor(null);

  const isActiveRoute = (path) => {
    if (!path) return false;
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  /** =========================
   *  Drawer Content
   * ========================== */
  const renderDrawerContent = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <CircularProgress size={40} />
        </Box>
      );
    }

    if (filteredMenusByRole.length === 0) {
      return (
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography color="textSecondary" gutterBottom>
            No menus assigned to your role
          </Typography>
          <Typography variant="caption" color="textSecondary">
            Contact administrator to get access
          </Typography>
        </Box>
      );
    }

    if (visibleGroups.length === 0 && searchQuery) {
      return (
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography color="textSecondary">
            No menus match your search
          </Typography>
        </Box>
      );
    }

    return (
      <List sx={{ flexGrow: 1, overflowY: 'auto', px: drawerCollapsed ? 1 : 2 }}>
        {visibleGroups.map((group, groupIndex) => (
          <React.Fragment key={groupIndex}>
            {!drawerCollapsed && group.title && (
              <Typography
                variant="caption"
                sx={{
                  px: 2,
                  pt: 2,
                  pb: 1,
                  display: 'block',
                  color: 'text.secondary',
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                {group.title}
              </Typography>
            )}

            {group.items.map((item) => {
              const active = isActiveRoute(item.path);
              const IconComponent = getIconComponent(item.iconName);

              return (
                <Tooltip
                  key={item.id}
                  title={drawerCollapsed ? item.text : ''}
                  placement="right"
                  arrow
                >
                  <ListItemButton
                    selected={active}
                    onClick={() => item.path && navigate(item.path)}
                    sx={{
                      borderRadius: 1,
                      mb: 0.5,
                      minHeight: 48,
                      justifyContent: drawerCollapsed ? 'center' : 'flex-start',
                      px: drawerCollapsed ? 1 : 2,
                      '&.Mui-selected': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.15),
                        },
                        '& .MuiListItemIcon-root': {
                          color: theme.palette.primary.main,
                        },
                        '& .MuiListItemText-primary': {
                          color: theme.palette.primary.main,
                          fontWeight: 600,
                        }
                      }
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: drawerCollapsed ? 'auto' : 40,
                        justifyContent: 'center',
                        color: active ? theme.palette.primary.main : 'inherit'
                      }}
                    >
                      <IconComponent />
                    </ListItemIcon>

                    {!drawerCollapsed && (
                      <>
                        <ListItemText
                          primary={item.text}
                          primaryTypographyProps={{
                            fontWeight: active ? 600 : 400,
                            fontSize: '0.9rem'
                          }}
                        />
                        {item.badge && (
                          <Badge badgeContent={item.badge} color="primary" />
                        )}
                      </>
                    )}
                  </ListItemButton>
                </Tooltip>
              );
            })}
          </React.Fragment>
        ))}
      </List>
    );
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar sx={{
        justifyContent: drawerCollapsed ? 'center' : 'space-between',
        px: drawerCollapsed ? 1 : 2,
        minHeight: '64px'
      }}>
        <Box
          component="img"
          src="/assets/image.jpeg"
          alt="Company Logo"
          sx={{
            width: drawerCollapsed ? 40 : 100,
            height: drawerCollapsed ? 40 : 100,
            objectFit: 'contain',
            transition: theme.transitions.create(['width', 'height'], {
              duration: theme.transitions.duration.shorter,
            }),
          }}
          onError={(e) => {
            e.target.style.display = 'none'; // Hide if image fails to load
          }}
        />
        {!isMobile && (
          <IconButton onClick={handleDrawerToggle} size="small">
            {drawerCollapsed ? <ChevronRight /> : <ChevronLeft />}
          </IconButton>
        )}
      </Toolbar>

      <Divider />

      {!drawerCollapsed && filteredMenusByRole.length > 0 && (
        <Box sx={{ px: 2, py: 1 }}>
          <Paper
            sx={{
              p: '2px 4px',
              display: 'flex',
              alignItems: 'center',
              backgroundColor: alpha(theme.palette.common.black, 0.04),
              borderRadius: 2
            }}
          >
            <IconButton sx={{ p: '10px' }}>
              <Search fontSize="small" />
            </IconButton>
            <InputBase
              placeholder="Search menus..."
              sx={{ ml: 1, flex: 1 }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Paper>
        </Box>
      )}

      {filteredMenusByRole.length > 0 && <Divider sx={{ mt: drawerCollapsed ? 1 : 0 }} />}

      {renderDrawerContent()}

      {!drawerCollapsed && (
        <>
          <Divider />
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar sx={{ width: 40, height: 40, bgcolor: theme.palette.primary.main }}>
                {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </Avatar>
              <Box sx={{ overflow: 'hidden' }}>
                <Typography variant="subtitle2" noWrap>
                  {user?.firstName} {user?.lastName}
                </Typography>
                <Typography variant="caption" color="textSecondary" noWrap>
                  {getRoleName()}
                </Typography>
              </Box>
            </Box>
          </Box>
        </>
      )}
    </Box>
  );

  const drawerWidthValue = drawerCollapsed ? collapsedDrawerWidth : drawerWidth;

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          ml: { sm: drawerWidthValue },
          width: { sm: `calc(100% - ${drawerWidthValue}px)` },
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          boxShadow: '0 1px 4px rgba(0,0,0,0.1)'
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 500 }}>
            {visibleGroups.flatMap(g => g.items).find(i => isActiveRoute(i.path))?.text || 'Dashboard'}
          </Typography>

          {/* <Tooltip title="Change Language">
            <IconButton color="inherit" onClick={() => {
              const nextLang = languages.find(l => l.code !== currentLanguage);
              if (nextLang) changeLanguage(nextLang.code);
            }}> */}
              {/* <Translate />
            </IconButton>
          </Tooltip> */}

          <Tooltip title="Profile">
            <IconButton color="inherit" onClick={openProfileMenu}>
              <Avatar sx={{ width: 35, height: 35, bgcolor: theme.palette.primary.main }}>
                {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </Avatar>
            </IconButton>
          </Tooltip>

          <Menu
            anchorEl={profileAnchor}
            open={Boolean(profileAnchor)}
            onClose={closeProfileMenu}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={() => { navigate('/profile'); closeProfileMenu(); }}>
              <ListItemIcon><Person fontSize="small" /></ListItemIcon>
              Profile
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidthValue }, flexShrink: 0 }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              borderRight: `1px solid ${theme.palette.divider}`
            }
          }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              width: drawerWidthValue,
              boxSizing: 'border-box',
              borderRight: `1px solid ${theme.palette.divider}`,
              transition: theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
              overflowX: 'hidden'
            }
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidthValue}px)` },
          minHeight: '100vh',
          backgroundColor: theme.palette.background.default
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;