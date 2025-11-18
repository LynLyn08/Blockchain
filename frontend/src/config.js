// src/config.js
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const IPFS_GATEWAY = "http://localhost:9090/ipfs";

// Debug tạm: Log address
console.log("Loaded CONTRACT_ADDRESS:", CONTRACT_ADDRESS);