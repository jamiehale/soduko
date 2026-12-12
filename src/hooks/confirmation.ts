import { useState, useCallback } from 'react';

const useConfirmation = <Args extends unknown[]>(onConfirm: (...args: Args) => void) => {
  const [confirming, setConfirming] = useState(false);

  const confirm = useCallback(() => {
    setConfirming(true);
  }, [setConfirming]);

  const handleConfirm = useCallback((...args: Args) => {
    setConfirming(false);
    onConfirm(...args);
  }, [setConfirming, onConfirm]);

  const handleCancel = useCallback(() => {
    setConfirming(false);
  }, [setConfirming]);

  return {
    confirming,
    confirm,
    handleConfirm,
    handleCancel,
  };
};

export default useConfirmation;
