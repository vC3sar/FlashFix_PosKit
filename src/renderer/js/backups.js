export const backupMethods = {
    renderBackupStatus(message, variant = 'default') {
        const status = document.getElementById('backup-status');
        if (!status) return;

        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    getBackupModeLabel(mode) {
        const normalized = String(mode || '').toLowerCase();
        if (normalized === 'automatic') return 'Automático';
        if (normalized === 'safety') return 'Seguridad';
        return 'Manual';
    },

    async loadBackupSettings() {
        try {
            const [settings, backups] = await Promise.all([
                window.api.backup.getSettings(),
                window.api.backup.listBackups()
            ]);

            this.backupSettings = settings || {};
            this.backupItems = backups || [];

            const destinationInput = document.getElementById('backup-destination');
            if (destinationInput) {
                destinationInput.value = this.backupSettings.effective_destination
                    || this.backupSettings.destination
                    || this.backupSettings.default_destination
                    || '';
            }

            const defaultPathNote = document.getElementById('backup-default-path-note');
            if (defaultPathNote) {
                defaultPathNote.textContent = `Predeterminada: ${this.backupSettings.default_destination || ''}`;
            }

            const maxInput = document.getElementById('backup-max-backups');
            if (maxInput) {
                maxInput.value = String(this.backupSettings.max_backups || 10);
            }

            const lastAutoAt = document.getElementById('backup-last-auto-at');
            if (lastAutoAt) {
                lastAutoAt.value = this.formatBackupDate(this.backupSettings.last_auto_backup_at);
            }

            const autoEnabled = document.getElementById('backup-auto-enabled');
            if (autoEnabled) {
                autoEnabled.checked = !!this.backupSettings.auto_enabled;
            }

            this.renderBackupSettings();
        } catch (e) {
            this.renderBackupStatus('No se pudo cargar la configuración de respaldos: ' + e.message, 'error');
        }
    },

    renderBackupSettings() {
        const tbody = document.getElementById('backups-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (this.backupItems.length === 0) {
            this.renderBackupStatus('Aún no hay respaldos guardados.', 'info');
            return;
        }

        this.renderBackupStatus(`Hay ${this.backupItems.length} respaldos disponibles.`, 'info');

        this.backupItems.forEach(backup => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatBackupDate(backup.created_at)}</td>
                <td title="${backup.path}">${backup.folder_name}</td>
                <td>${backup.size_label || this.formatBackupSize(backup.size_bytes)}</td>
                <td><span class="badge badge-secondary">${this.getBackupModeLabel(backup.mode)}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" data-backup-action="restore" data-backup-id="${backup.id}" data-backup-name="${backup.folder_name}" title="Restaurar este respaldo"><i class="fa-solid fa-clock-rotate-left"></i></button>
                    <button class="btn btn-sm btn-danger" data-backup-action="delete" data-backup-id="${backup.id}" data-backup-name="${backup.folder_name}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(row);
        });
    },

    async saveBackupPreferences() {
        const maxInput = document.getElementById('backup-max-backups');
        const autoEnabled = document.getElementById('backup-auto-enabled');
        if (!maxInput || !autoEnabled) return;

        const maxBackups = Number.parseInt(maxInput.value, 10);
        if (!Number.isFinite(maxBackups) || maxBackups <= 0) {
            this.renderBackupStatus('El máximo de backups debe ser un número mayor a cero.', 'warning');
            return;
        }

        try {
            this.renderBackupStatus('Guardando configuración de respaldos...', 'info');
            this.backupSettings = await window.api.backup.updateSettings({
                max_backups: maxBackups,
                auto_enabled: autoEnabled.checked
            });
            await this.loadBackupSettings();
            this.renderBackupStatus('Configuración de respaldos guardada correctamente.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo guardar la configuración de respaldos: ' + e.message, 'error');
        }
    },

    async chooseBackupFolder() {
        try {
            const destination = await window.api.backup.chooseDestination();
            if (!destination) return;

            this.renderBackupStatus('Guardando carpeta de respaldo...', 'info');
            this.backupSettings = await window.api.backup.updateSettings({
                destination
            });
            await this.loadBackupSettings();
            this.renderBackupStatus('Carpeta de respaldo actualizada correctamente.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo guardar la carpeta de respaldo: ' + e.message, 'error');
        }
    },

    async resetBackupFolder() {
        try {
            this.renderBackupStatus('Restableciendo carpeta predeterminada...', 'info');
            this.backupSettings = await window.api.backup.updateSettings({
                destination: ''
            });
            await this.loadBackupSettings();
            this.renderBackupStatus('Se restauró la carpeta predeterminada.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo restablecer la carpeta predeterminada: ' + e.message, 'error');
        }
    },

    async createBackupNow() {
        if (this.backupOperationInProgress) return;
        this.backupOperationInProgress = true;

        try {
            this.renderBackupStatus('Creando backup completo... espera un momento.', 'warning');
            await window.api.backup.createBackup();
            await this.loadBackupSettings();
            this.renderBackupStatus('Backup creado correctamente.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo crear el backup: ' + e.message, 'error');
        } finally {
            this.backupOperationInProgress = false;
        }
    },

    async exportData() {
        if (this.backupOperationInProgress) return;
        this.backupOperationInProgress = true;
        this.renderPortabilityStatus('Preparando exportación... selecciona dónde guardar el archivo.', 'warning');

        try {
            const res = await window.api.backup.exportData();
            if (!res || res.canceled) {
                this.renderPortabilityStatus('Exportación cancelada.', 'info');
                return;
            }

            this.renderPortabilityStatus(`✅ Datos exportados correctamente en: ${res.filePath} (${res.size_label})`, 'success');
        } catch (e) {
            this.renderPortabilityStatus('❌ Error al exportar datos: ' + e.message, 'error');
        } finally {
            this.backupOperationInProgress = false;
        }
    },

    async importData() {
        if (this.backupOperationInProgress) return;
        this.backupOperationInProgress = true;
        this.renderPortabilityStatus('Esperando confirmación de importación...', 'warning');

        try {
            const res = await window.api.backup.importData();
            if (!res || res.canceled) {
                this.renderPortabilityStatus('Importación cancelada.', 'info');
                return;
            }

            if (res.success) {
                this.renderPortabilityStatus(`✅ Datos importados con éxito. Se creó un respaldo de seguridad: ${res.safety_backup_id}. Por favor, reinicia la aplicación para cargar los nuevos datos.`, 'success');
                alert('Los datos se han importado correctamente.\nLa aplicación se reiniciará automáticamente para aplicar los cambios.');
                window.location.reload();
            }
        } catch (e) {
            this.renderPortabilityStatus('❌ Error al importar datos: ' + e.message, 'error');
        } finally {
            this.backupOperationInProgress = false;
        }
    },

    renderPortabilityStatus(message, variant = 'default') {
        const status = document.getElementById('portability-status');
        if (!status) return;

        status.textContent = message;
        status.className = `settings-status is-${variant}`;
    },

    handleBackupTableClick(event) {
        const button = event.target.closest('button[data-backup-action]');
        if (!button) return;

        const action = button.dataset.backupAction;
        const backupId = button.dataset.backupId;
        const backupName = button.dataset.backupName || backupId;

        if (!backupId) return;

        if (action === 'restore') {
            this.showBackupRestoreModal(backupId, backupName);
            return;
        }

        if (action === 'delete') {
            this.deleteBackup(backupId, backupName);
        }
    },

    showBackupRestoreModal(backupId, backupName) {
        this.pendingBackupRestoreId = backupId;
        const name = document.getElementById('backup-restore-name');
        const details = document.getElementById('backup-restore-details');
        const modal = document.getElementById('backup-restore-modal');

        if (name) name.textContent = backupName || backupId;
        if (details) {
            const item = this.backupItems.find(b => b.id === backupId);
            if (item) {
                details.innerHTML = `
                    Creado el: <strong>${this.formatBackupDate(item.created_at)}</strong><br>
                    Tamaño: <strong>${item.size_label || this.formatBackupSize(item.size_bytes)}</strong><br>
                    Tipo: <strong>${this.getBackupModeLabel(item.mode)}</strong>
                `;
            } else {
                details.textContent = 'No hay detalles adicionales.';
            }
        }

        if (modal) modal.hidden = false;
    },

    hideBackupRestoreModal() {
        this.pendingBackupRestoreId = null;
        const modal = document.getElementById('backup-restore-modal');
        if (modal) modal.hidden = true;
    },

    async confirmRestoreBackup() {
        if (!this.pendingBackupRestoreId) return;

        const backupId = this.pendingBackupRestoreId;
        this.hideBackupRestoreModal();

        try {
            this.renderBackupStatus('Restaurando respaldo... la interfaz se recargará al terminar.', 'warning');
            await window.api.backup.restoreBackup(backupId);
            this.renderBackupStatus('Respaldo restaurado correctamente. Recargando aplicación...', 'success');
            setTimeout(() => window.location.reload(), 1500);
        } catch (e) {
            this.renderBackupStatus('No se pudo restaurar el respaldo: ' + e.message, 'error');
        }
    },

    async deleteBackup(backupId, backupName) {
        const confirmed = confirm(`¿Eliminar el respaldo "${backupName || backupId}"? Esta acción no se puede deshacer.`);
        if (!confirmed) return;

        try {
            this.renderBackupStatus('Eliminando respaldo...', 'warning');
            await window.api.backup.deleteBackup(backupId);
            await this.loadBackupSettings();
            this.renderBackupStatus('Respaldo eliminado correctamente.', 'success');
        } catch (e) {
            this.renderBackupStatus('No se pudo eliminar el respaldo: ' + e.message, 'error');
        }
    }
};
