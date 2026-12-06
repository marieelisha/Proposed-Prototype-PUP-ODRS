'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ClaimMethod,
  COURIER_DELIVERY_FEE,
  DEFAULT_USER,
  DocumentCatalogItem,
  DocumentRequestRecord,
  DraftDocumentItem,
  INITIAL_DRAFT_FILES,
  INITIAL_DRAFT_ITEMS,
  INITIAL_REQUESTS,
  OdrsUser,
  ONLINE_PROCESSING_FEE,
  RequesterCategory,
  STAMP_TAX_FEE,
  UploadedRequirement,
} from './odrs-data';

interface OdrsState {
  currentUser: OdrsUser;
  registeredUsers: OdrsUser[];
  isAuthenticated: boolean;
  requests: DocumentRequestRecord[];
  activeReviewId: string;
  draftItems: DraftDocumentItem[];
  draftFiles: UploadedRequirement[];
  draftClaimMethod: ClaimMethod;
  draftCourierAddress: string;
  hydrated: boolean;
}

interface SignupPayload {
  role: RequesterCategory;
  studentNumber: string;
  campus: string;
  legalName: string;
  email: string;
  mobile: string;
  password: string;
}

interface OdrsContextValue extends OdrsState {
  login: (identifier: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  signup: (payload: SignupPayload) => OdrsUser;
  setActiveReviewId: (id: string) => void;
  addDraftDocument: (doc: DocumentCatalogItem) => void;
  updateDraftCopies: (id: string, delta: number) => void;
  updateDraftPurpose: (id: string, purpose: string) => void;
  removeDraftDocument: (id: string) => void;
  clearDraft: () => void;
  startFreshDraft: () => void;
  addDraftFile: (file: File) => void;
  removeDraftFile: (id: string) => void;
  setDraftClaimMethod: (method: ClaimMethod) => void;
  setDraftCourierAddress: (address: string) => void;
  submitDraftRequest: () => DocumentRequestRecord;
  advanceRequestStage: (requestId: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'pup_odrs_portal_state_v1';

const defaultState: OdrsState = {
  currentUser: DEFAULT_USER,
  registeredUsers: [DEFAULT_USER],
  isAuthenticated: true,
  requests: INITIAL_REQUESTS,
  activeReviewId: INITIAL_REQUESTS[0].id,
  draftItems: INITIAL_DRAFT_ITEMS,
  draftFiles: INITIAL_DRAFT_FILES,
  draftClaimMethod: 'pickup',
  draftCourierAddress: '',
  hydrated: false,
};

const OdrsContext = createContext<OdrsContextValue | null>(null);

export function OdrsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<OdrsState>(defaultState);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<OdrsState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            hydrated: true,
          }));
        } else {
          setState((prev) => ({ ...prev, hydrated: true }));
        }
      } catch {
        setState((prev) => ({ ...prev, hydrated: true }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      const { hydrated: _hydrated, ...serializable } = state;
      void _hydrated;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const login = (identifier: string, password: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const matched = state.registeredUsers.find(
      (u) =>
        u.studentNumber.toLowerCase() === cleanId ||
        u.email.toLowerCase() === cleanId
    );
    if (!matched || matched.password !== password) {
      return {
        ok: false,
        error:
          'Invalid student number or password. Please check your credentials and try again.',
      };
    }
    setState((prev) => ({
      ...prev,
      currentUser: matched,
      isAuthenticated: true,
    }));
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  };

  const signup = (payload: SignupPayload): OdrsUser => {
    const parts = payload.legalName.split(',');
    let firstName = payload.legalName.trim();
    let lastName = '';
    if (parts.length >= 2) {
      lastName = parts[0].trim();
      firstName = parts[1].trim().split(' ')[0] || parts[1].trim();
    } else {
      const words = payload.legalName.trim().split(/\s+/);
      firstName = words[0] || 'Iskolar';
      lastName = words.slice(1).join(' ');
    }

    const newUser: OdrsUser = {
      id: `usr-${Date.now()}`,
      studentNumber: payload.studentNumber.trim(),
      firstName,
      lastName,
      fullName: lastName ? `${firstName} ${lastName}` : firstName,
      legalName: payload.legalName.trim(),
      email: payload.email.trim(),
      mobile: payload.mobile.trim(),
      campus: payload.campus,
      program:
        payload.role === 'alumni'
          ? 'BS Information Technology (Alumni)'
          : payload.role === 'rep'
            ? 'Authorized Representative Record'
            : 'BS Computer Science (CCIS)',
      role: payload.role,
      password: payload.password,
    };

    setState((prev) => ({
      ...prev,
      registeredUsers: [
        ...prev.registeredUsers.filter(
          (u) =>
            u.studentNumber.toLowerCase() !==
            newUser.studentNumber.toLowerCase()
        ),
        newUser,
      ],
      currentUser: newUser,
    }));

    return newUser;
  };

  const setActiveReviewId = (id: string) => {
    setState((prev) => ({ ...prev, activeReviewId: id }));
  };

  const addDraftDocument = (doc: DocumentCatalogItem) => {
    setState((prev) => {
      const existing = prev.draftItems.find((item) => item.catalogId === doc.id);
      if (existing) {
        return {
          ...prev,
          draftItems: prev.draftItems.map((item) =>
            item.catalogId === doc.id
              ? { ...item, copies: item.copies + 1 }
              : item
          ),
        };
      }
      const nextItem: DraftDocumentItem = {
        id: `draft-${doc.id}-${Date.now()}`,
        catalogId: doc.id,
        name: doc.name,
        price: doc.price,
        eta: doc.eta,
        copies: 1,
        purpose: 'Employment',
      };
      return {
        ...prev,
        draftItems: [...prev.draftItems, nextItem],
      };
    });
  };

  const updateDraftCopies = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      draftItems: prev.draftItems.map((item) =>
        item.id === id
          ? { ...item, copies: Math.max(1, item.copies + delta) }
          : item
      ),
    }));
  };

  const updateDraftPurpose = (id: string, purpose: string) => {
    setState((prev) => ({
      ...prev,
      draftItems: prev.draftItems.map((item) =>
        item.id === id ? { ...item, purpose } : item
      ),
    }));
  };

  const removeDraftDocument = (id: string) => {
    setState((prev) => ({
      ...prev,
      draftItems: prev.draftItems.filter((item) => item.id !== id),
    }));
  };

  const clearDraft = () => {
    setState((prev) => ({
      ...prev,
      draftItems: [],
      draftFiles: [],
    }));
  };

  const startFreshDraft = () => {
    setState((prev) => ({
      ...prev,
      draftItems: [],
      draftFiles: [],
      draftClaimMethod: 'pickup',
      draftCourierAddress: '',
    }));
  };

  const addDraftFile = (file: File) => {
    const sizeMb = Math.max(0.1, file.size / (1024 * 1024)).toFixed(1);
    const id = `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const isPdf = file.name.toLowerCase().endsWith('.pdf');
    const newFile: UploadedRequirement = {
      id,
      name: file.name,
      sizeBytes: file.size,
      sizeLabel: `${sizeMb} MB`,
      progress: 20,
      status: 'uploading',
      fileType: isPdf ? 'pdf' : 'image',
    };

    setState((prev) => ({
      ...prev,
      draftFiles: [...prev.draftFiles, newFile],
    }));

    // Smooth staged upload simulation (20% -> 65% -> 100%)
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        draftFiles: prev.draftFiles.map((f) =>
          f.id === id ? { ...f, progress: 65 } : f
        ),
      }));
    }, 350);

    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        draftFiles: prev.draftFiles.map((f) =>
          f.id === id ? { ...f, progress: 100, status: 'completed' } : f
        ),
      }));
    }, 900);
  };

  const removeDraftFile = (id: string) => {
    setState((prev) => ({
      ...prev,
      draftFiles: prev.draftFiles.filter((f) => f.id !== id),
    }));
  };

  const setDraftClaimMethod = (method: ClaimMethod) => {
    setState((prev) => ({ ...prev, draftClaimMethod: method }));
  };

  const setDraftCourierAddress = (address: string) => {
    setState((prev) => ({ ...prev, draftCourierAddress: address }));
  };

  const submitDraftRequest = (): DocumentRequestRecord => {
    const items =
      state.draftItems.length > 0 ? state.draftItems : INITIAL_DRAFT_ITEMS;
    const attachments =
      state.draftFiles.length > 0
        ? state.draftFiles.map((f) => ({
            ...f,
            progress: 100,
            status: 'completed' as const,
          }))
        : INITIAL_DRAFT_FILES;

    const documentFee = items.reduce(
      (sum, item) => sum + item.price * item.copies,
      0
    );
    const stampTax = STAMP_TAX_FEE;
    const processingFee = ONLINE_PROCESSING_FEE;
    const courierFee =
      state.draftClaimMethod === 'courier' ? COURIER_DELIVERY_FEE : 0;
    const totalFee = documentFee + stampTax + processingFee + courierFee;

    const nextSeq = 843 + state.requests.length - INITIAL_REQUESTS.length;
    const refNo = `ODRS-2026-0${nextSeq}`;
    const orNo = `OR-2026-${885106 + state.requests.length}`;

    const today = new Date();
    const dateFiled = today.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const releaseDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    const estRelease = releaseDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const newRecord: DocumentRequestRecord = {
      id: `req-${Date.now()}`,
      referenceNo: refNo,
      orNumber: orNo,
      items,
      attachments,
      claimMethod: state.draftClaimMethod,
      courierAddress: state.draftCourierAddress,
      claimingLocation:
        state.draftClaimMethod === 'courier'
          ? state.draftCourierAddress || 'Courier Delivery (Metro Manila)'
          : `South Wing Window 4 • ${state.currentUser.campus.split(',')[0]}`,
      dateFiled,
      estRelease,
      documentFee,
      stampTax,
      processingFee,
      courierFee,
      totalFee,
      status: 'processing',
      currentStage: 2,
      stageDates: {
        submitted: `${dateFiled} • Just now`,
        paid: 'Awaiting Confirmation',
        verifying: 'Queued',
        drySeal: 'Pending',
        release: `Est. ${releaseDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })}`,
      },
      justSubmitted: true,
    };

    setState((prev) => ({
      ...prev,
      requests: [
        newRecord,
        ...prev.requests.map((r) => ({ ...r, justSubmitted: false })),
      ],
      activeReviewId: newRecord.id,
      draftItems: INITIAL_DRAFT_ITEMS,
      draftFiles: INITIAL_DRAFT_FILES,
      draftClaimMethod: 'pickup',
      draftCourierAddress: '',
    }));

    return newRecord;
  };

  const advanceRequestStage = (requestId: string) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((req) => {
        if (req.id !== requestId) return req;
        const nextStage = Math.min(5, req.currentStage + 1) as
          | 1
          | 2
          | 3
          | 4
          | 5;
        const todayStr = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });

        const updatedDates = { ...req.stageDates };
        if (nextStage >= 3) {
          updatedDates.paid = 'OR Verified';
          updatedDates.verifying =
            nextStage === 3 ? 'In Progress' : todayStr;
        }
        if (nextStage >= 4) {
          updatedDates.drySeal = nextStage === 4 ? 'In Progress' : todayStr;
        }
        if (nextStage === 5) {
          updatedDates.drySeal = todayStr;
          updatedDates.release =
            req.status === 'ready' ? `Claimed ${todayStr}` : 'Ready at Window 4';
        }

        const nextStatus =
          req.currentStage === 5 && req.status === 'ready'
            ? 'claimed'
            : nextStage === 5
              ? 'ready'
              : 'processing';

        return {
          ...req,
          currentStage: nextStage,
          status: nextStatus,
          stageDates: updatedDates,
          justSubmitted: false,
        };
      }),
    }));
  };

  const resetDemoData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState({ ...defaultState, hydrated: true });
  };

  return (
    <OdrsContext.Provider
      value={{
        ...state,
        login,
        logout,
        signup,
        setActiveReviewId,
        addDraftDocument,
        updateDraftCopies,
        updateDraftPurpose,
        removeDraftDocument,
        clearDraft,
        startFreshDraft,
        addDraftFile,
        removeDraftFile,
        setDraftClaimMethod,
        setDraftCourierAddress,
        submitDraftRequest,
        advanceRequestStage,
        resetDemoData,
      }}
    >
      {children}
    </OdrsContext.Provider>
  );
}

export function useOdrs(): OdrsContextValue {
  const ctx = useContext(OdrsContext);
  if (!ctx) {
    throw new Error('useOdrs must be used inside OdrsProvider');
  }
  return ctx;
}
