# Portable edition

The portable target is configured in electron-builder. Before production release, implement and test an explicit portable data-directory resolver. Do not assume Electron's default `userData` path is portable. Verify data persistence when the executable and data folder are moved to another drive.
