'use client';

import { createContext, useContext, useReducer, type ReactNode, type Dispatch } from 'react';
import type { AppState, AppAction } from '@/types';

const initialProduct = {
  name: '',
  tagline: '',
  description: '',
  price: '',
  imagePrompt: '',
  imageUrl: '',
  features: [],
  targetAudience: '',
  ctaText: 'Buy Now',
};

const initialState: AppState = {
  messages: [],
  streamingMessage: '',
  currentAgent: null,
  product: initialProduct,
  manifestationStep: 'idle',
  deployment: null,
  isStreaming: false,
  error: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
        streamingMessage: '',
      };
    case 'UPDATE_STREAMING_MESSAGE':
      return { ...state, streamingMessage: state.streamingMessage + action.payload };
    case 'SET_CURRENT_AGENT':
      return { ...state, currentAgent: action.payload };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        product: { ...state.product, ...action.payload },
      };
    case 'SET_MANIFESTATION_STEP':
      return { ...state, manifestationStep: action.payload };
    case 'SET_DEPLOYMENT':
      return { ...state, deployment: action.payload };
    case 'SET_STREAMING':
      return { ...state, isStreaming: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

const ProductContext = createContext<{
  state: AppState;
  dispatch: Dispatch<AppAction>;
} | null>(null);

export function ProductProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <ProductContext.Provider value={{ state, dispatch }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProduct() {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProduct must be used within a ProductProvider');
  }
  return context;
}
