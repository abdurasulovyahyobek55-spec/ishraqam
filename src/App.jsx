import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { CategorySidebar } from './components/CategorySidebar';
import { ContactGrid } from './components/ContactGrid';
import { FloatingActionBar } from './components/FloatingActionBar';
import { BulkSmsModal } from './components/BulkSmsModal';
import { ContactModal } from './components/ContactModal';
import { CategoryModal } from './components/CategoryModal';
import { DataManagementModal } from './components/DataManagementModal';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastContainer } from './components/ToastContainer';

function Dashboard() {
  const {
    activeCategoryId,
    selectedContacts,
    deleteContact,
    deleteCategory,
    tr,
  } = useApp();

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [dataModalOpen, setDataModalOpen] = useState(false);

  const [smsModalState, setSmsModalState] = useState({ open: false, recipients: [] });

  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleOpenAddContact = () => {
    setEditingContact(null);
    setContactModalOpen(true);
  };

  const handleOpenEditContact = (contact) => {
    setEditingContact(contact);
    setContactModalOpen(true);
  };

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat) => {
    setEditingCategory(cat);
    setCategoryModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'contact') {
      deleteContact(deleteTarget.item.id);
    } else if (deleteTarget.type === 'category') {
      deleteCategory(deleteTarget.item.id);
    }
    setDeleteTarget(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 dark:from-slate-950 dark:via-indigo-950/20 dark:to-slate-950 transition-colors duration-300">
      <Header
        onOpenAddContact={handleOpenAddContact}
        onOpenDataModal={() => setDataModalOpen(true)}
      />

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6"
      >
        <CategorySidebar
          onAddCategory={handleOpenAddCategory}
          onEditCategory={handleOpenEditCategory}
          onDeleteCategory={(cat, count) =>
            setDeleteTarget({ type: 'category', item: cat, count })
          }
        />

        <ContactGrid
          onAddContact={handleOpenAddContact}
          onEditContact={handleOpenEditContact}
          onDeleteContact={(contact) =>
            setDeleteTarget({ type: 'contact', item: contact })
          }
          onOpenSingleSms={(contact) =>
            setSmsModalState({ open: true, recipients: [contact] })
          }
        />
      </motion.main>

      <FloatingActionBar
        onOpenBulkSms={() =>
          setSmsModalState({ open: true, recipients: selectedContacts })
        }
      />

      <BulkSmsModal
        isOpen={smsModalState.open}
        initialRecipients={smsModalState.recipients}
        onClose={() => setSmsModalState({ open: false, recipients: [] })}
      />

      <ContactModal
        isOpen={contactModalOpen}
        editingContact={editingContact}
        defaultCategoryId={activeCategoryId}
        onClose={() => setContactModalOpen(false)}
      />

      <CategoryModal
        isOpen={categoryModalOpen}
        editingCategory={editingCategory}
        onClose={() => setCategoryModalOpen(false)}
      />

      <DataManagementModal
        isOpen={dataModalOpen}
        onClose={() => setDataModalOpen(false)}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === 'category'
            ? tr('deleteCategoryConfirmTitle')
            : tr('deleteContactConfirmTitle')
        }
        description={
          deleteTarget?.type === 'category'
            ? tr('deleteCategoryConfirmDesc', {
                name: deleteTarget.item.name,
                count: deleteTarget.count,
              })
            : deleteTarget
            ? tr('deleteContactConfirmDesc', {
                name: deleteTarget.item.fullName,
              })
            : ''
        }
        confirmLabel={tr('delete')}
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}
