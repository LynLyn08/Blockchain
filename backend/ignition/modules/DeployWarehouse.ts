 import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
const WarehouseModule = buildModule("WarehouseModule", (m) => {
  // Định nghĩa việc triển khai contract tên là "Warehouse"
  const warehouse = m.contract("Warehouse", []);
  return { warehouse };
});
export default WarehouseModule;