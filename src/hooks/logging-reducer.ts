import { useReducer, useCallback, type Reducer } from 'react';

const useLoggingReducer = <S, A>(reducer: Reducer<S, A>, initialState: S, label = 'loggingReducer', log = true) => {
  const loggingReducer = useCallback((state: S, action: A) => {
    if (log) {
      console.group(label);
      console.log('BEFORE', state);
      console.log('ACTION', action);
      const newState = reducer(state, action);
      console.log('AFTER', newState);
      console.groupEnd();
      return newState;
    }
    return reducer(state, action);
  }, [reducer, label, log]);
    
  const [state, dispatch] = useReducer(loggingReducer, initialState);

  return [
    state,
    dispatch,
  ] as const;
};

export default useLoggingReducer;
