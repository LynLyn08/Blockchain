import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Box, Drawer, List, ListItem,
  ListItemIcon, ListItemText, CssBaseline, IconButton, Divider
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory';
import HistoryIcon from '@mui/icons-material/History';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';

const drawerWidth = 240;

const menuItems = [
  { text: 'Tổng quan', icon: <DashboardIcon />, path: '/' },
  { text: 'Quản lý kho', icon: <InventoryIcon />, path: '/warehouse' },
  { text: 'Lịch sử', icon: <HistoryIcon />, path: '/history' },
];

const NavListItem = ({ to, icon, text }) => (
  <ListItem
    button
    component={NavLink}
    to={to}
    sx={{
      borderRadius: '8px',
      mx: 1,
      mb: 0.5,
      '&.active': {
        background: 'linear-gradient(45deg, rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.3))',
        color: 'primary.main',
      },
      '&:hover': {
        background: 'rgba(0, 0, 0, 0.1)',
        transform: 'translateX(4px)',
        transition: 'all 0.2s ease-in-out',
      },
    }}
  >
    <ListItemIcon sx={{ color: 'inherit' }}>{icon}</ListItemIcon>
    <ListItemText primary={text} />
  </ListItem>
);

function MainLayout({ mode, toggleMode, children, isOwner }) {
  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: `calc(100% - ${drawerWidth}px)`,
          ml: `${drawerWidth}px`,
          bgcolor: 'background.paper',
          borderBottom: '1px solid rgba(0, 0, 0, 0.12)',
        }}
        elevation={0}
      >
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, color: 'text.primary' }}>
            Quản lý Kho Blockchain
          </Typography>
          <IconButton color="inherit" onClick={toggleMode} sx={{ mr: 2 }}>
            {mode === 'dark' ? <LightModeIcon sx={{ color: 'text.primary' }} /> : <DarkModeIcon />}
          </IconButton>
          {children}
        </Toolbar>
      </AppBar>
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            background: mode === 'dark'
              ? 'linear-gradient(180deg, #1e1e2e 0%, #121212 100%)'
              : 'linear-gradient(180deg, #ffffff 0%, #f5f7fa 100%)',
            borderRight: 'none',
          },
        }}
        variant="permanent"
        anchor="left"
      >
        <Toolbar sx={{ display: 'flex', alignItems: 'center' }}>
          <img
            src="https://img.icons8.com/ios-filled/50/000000/blockchain-technology.png"
            alt="Blockchain"
            style={{ width: 32, marginRight: 8 }}
          />
          <Typography variant="h6">Kho hàng</Typography>
        </Toolbar>
        <Divider />
        <List sx={{ pt: 1 }}>
          {menuItems.map((item) => (
            <NavListItem to={item.path} icon={item.icon} text={item.text} key={item.text} />
          ))}
          {isOwner && (
            <>
              <Divider sx={{ my: 1 }} />
              <NavListItem to="/admin" icon={<AdminPanelSettingsIcon />} text="Quản trị" />
            </>
          )}
        </List>
      </Drawer>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: 'background.default',
          p: 3,
          minHeight: '100vh',
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}

export default MainLayout;