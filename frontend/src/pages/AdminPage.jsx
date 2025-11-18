import React from 'react';
import {
  Box, Typography, Paper, TextField, Button, List, ListItem,
  ListItemText, IconButton, CircularProgress
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

function AdminPage({
  newManagerAddress,
  setNewManagerAddress,
  addManager,
  removeManager,
  managers,
  loading
}) {
  return (
    <Paper sx={{ p: 3, borderRadius: 12 }}>
      <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
        👑 Quản lý Phân quyền
      </Typography>

      <Box component="form" onSubmit={addManager} sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <TextField
          fullWidth
          label="Địa chỉ ví của Manager mới"
          variant="outlined"
          value={newManagerAddress}
          onChange={(e) => setNewManagerAddress(e.target.value)}
          required
          placeholder="0x..."
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 8 } }}
        />
        <Button
          type="submit"
          variant="contained"
          startIcon={<PersonAddIcon />}
          disabled={loading}
          sx={{ height: '56px', whiteSpace: 'nowrap', borderRadius: 8, px: 3 }}
        >
          {loading ? <CircularProgress size={24} /> : 'Thêm Manager'}
        </Button>
      </Box>

      <Typography variant="h6" gutterBottom>Danh sách Manager hiện tại</Typography>
      <List>
        {managers.length > 0 ? (
          managers.map((managerAddress) => (
            <ListItem
              key={managerAddress}
              secondaryAction={
                <IconButton edge="end" aria-label="delete" onClick={() => removeManager(managerAddress)} disabled={loading}>
                  <DeleteIcon />
                </IconButton>
              }
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                mb: 1,
                '&:hover': { background: 'rgba(0, 0, 0, 0.04)' },
              }}
            >
              <ListItemText
                primary={managerAddress}
                primaryTypographyProps={{ sx: { wordBreak: 'break-all', fontSize: '0.95rem' } }}
              />
            </ListItem>
          ))
        ) : (
          <Typography color="text.secondary">Chưa có Manager nào.</Typography>
        )}
      </List>
    </Paper>
  );
}

export default AdminPage;