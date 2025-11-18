import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Grid, Card, CardContent, TextField, Button, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Typography,
  Box, CircularProgress, TableFooter, TablePagination, Link, Tooltip, Alert
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

function WarehousePage({
  loading,
  items,
  itemSku,
  setItemSku,
  itemName,
  setItemName,
  itemBatchNumber,
  setItemBatchNumber,
  itemQuantity,
  setItemQuantity,
  itemUnit,
  setItemUnit,
  itemSupplier,
  setItemSupplier,
  file,
  captureFile,
  addItem,
  exportItem,
  exportQuantities,
  handleExportQuantityChange,
  page,
  rowsPerPage,
  handleChangePage,
  handleChangeRowsPerPage,
  IPFS_GATEWAY,
  isAuthorized
}) {
  return (
    <Grid container spacing={4} justifyContent="center">
      <Grid item xs={12} md={5} lg={4}>
        <Card sx={{ height: '100%', borderRadius: 12 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom sx={{ textAlign: 'center', fontWeight: 'bold' }}>
              📦 Nhập kho
            </Typography>
            <form onSubmit={addItem}>
              <TextField
                label="Mã SKU *"
                fullWidth
                margin="normal"
                value={itemSku}
                onChange={(e) => setItemSku(e.target.value)}
                required
                disabled={!isAuthorized}
                placeholder="VD: LAP-001, GAO-ST25-001"
                helperText="Mã định danh unique cho sản phẩm"
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 8 } }}
              />
              <TextField
                label="Tên sản phẩm *"
                fullWidth
                margin="normal"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                required
                disabled={!isAuthorized}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 8 } }}
              />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Số lô"
                    fullWidth
                    margin="normal"
                    value={itemBatchNumber}
                    onChange={(e) => setItemBatchNumber(e.target.value)}
                    disabled={!isAuthorized}
                    placeholder="VD: LOT-2024-001"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 8 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Nhà cung cấp"
                    fullWidth
                    margin="normal"
                    value={itemSupplier}
                    onChange={(e) => setItemSupplier(e.target.value)}
                    disabled={!isAuthorized}
                    placeholder="VD: Công ty ABC"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 8 } }}
                  />
                </Grid>
              </Grid>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Số lượng *"
                    type="number"
                    fullWidth
                    margin="normal"
                    value={itemQuantity}
                    onChange={(e) => setItemQuantity(e.target.value)}
                    required
                    inputProps={{ min: 1 }}
                    disabled={!isAuthorized}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 8 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Đơn vị"
                    fullWidth
                    margin="normal"
                    value={itemUnit}
                    onChange={(e) => setItemUnit(e.target.value)}
                    disabled={!isAuthorized}
                    placeholder="VD: kg, cái, thùng"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 8 } }}
                  />
                </Grid>
              </Grid>
              <Tooltip title={!isAuthorized ? "Chỉ Owner hoặc Manager mới có thể thực hiện" : ""}>
                <span>
                  <Button
                    variant={file ? "contained" : "outlined"}
                    component="label"
                    fullWidth
                    startIcon={file ? <CheckCircleIcon /> : <CloudUploadIcon />}
                    sx={{ 
                      mt: 1, 
                      mb: 1, 
                      textTransform: 'none', 
                      borderRadius: 8,
                      ...(file && {
                        background: 'linear-gradient(135deg, #10B981, #34D399)',
                        color: 'white',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #059669, #10B981)',
                        }
                      })
                    }}
                    disabled={!isAuthorized}
                  >
                    {file ? `✓ ${file.name}` : 'Tải hóa đơn / chứng từ *'}
                    <input type="file" hidden onChange={captureFile} />
                  </Button>
                </span>
              </Tooltip>
              {!file && (
                <Alert severity="info" sx={{ mt: 1, mb: 1, borderRadius: 2 }}>
                  📎 Vui lòng tải lên hóa đơn hoặc chứng từ trước khi nhập kho
                </Alert>
              )}
              <Tooltip title={!isAuthorized ? "Chỉ Owner hoặc Manager mới có thể thực hiện" : ""}>
                <span>
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    sx={{ mt: 2, py: 1.5, borderRadius: 8 }}
                    disabled={loading || !isAuthorized}
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Xác nhận nhập kho'}
                  </Button>
                </span>
              </Tooltip>
            </form>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={7} lg={8}>
        <TableContainer component={Paper} sx={{ borderRadius: 12 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Mã SKU</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Tên sản phẩm</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Số lô</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Số lượng</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Đơn vị</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>NCC</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>IPFS</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Hành động</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items && items.length > 0 && (rowsPerPage > 0
                ? items.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                : items
              ).map((item) => (
                <TableRow key={`item-${item.id}`} hover sx={{ '&:hover': { background: 'rgba(0, 0, 0, 0.04)' } }}>
                  <TableCell>{item.id}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                      {item.sku || 'N/A'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Link component={RouterLink} to={`/item/${item.id}`} underline="hover">
                      {item.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {item.batchNumber || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>{item.quantity}</TableCell>
                  <TableCell>{item.unit || '-'}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {item.supplier || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      href={`${IPFS_GATEWAY}/${item.ipfsHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ borderRadius: 6 }}
                    >
                      Xem file
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <TextField
                        type="number"
                        size="small"
                        placeholder="SL"
                        value={exportQuantities[item.id] || ''}
                        onChange={(e) => handleExportQuantityChange(item.id, e.target.value)}
                        sx={{ width: '70px', mr: 1, '& .MuiOutlinedInput-root': { borderRadius: 6 } }}
                        inputProps={{ min: 1 }}
                        disabled={!isAuthorized}
                      />
                      <Tooltip title={!isAuthorized ? "Chỉ Owner hoặc Manager mới có thể thực hiện" : ""}>
                        <span>
                          <Button
                            variant="contained"
                            color="error"
                            size="small"
                            onClick={() => exportItem(item.id)}
                            disabled={loading || !exportQuantities[item.id] || !isAuthorized}
                            sx={{ borderRadius: 6 }}
                          >
                            Xuất
                          </Button>
                        </span>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
              {(!items || items.length === 0) && (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                    <Typography variant="body1" color="text.secondary">
                      Chưa có sản phẩm nào trong kho
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25, { label: 'Tất cả', value: -1 }]}
                  colSpan={9}
                  count={items.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
      </Grid>
    </Grid>
  );
}

export default WarehousePage;