/* global process */
import { contextBridge } from 'electron';

// Expose safe desktop app metadata to the client window
contextBridge.exposeInMainWorld('electronAPI', {
  isDesktop: true,
  platform: process.platform,
});
