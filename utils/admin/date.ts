export const formatDate = (dateInput: Date | string | number | null | undefined): string => {
    if (dateInput === null || dateInput === undefined) return 'N/A';
  
    let dateObject: Date;
    if (dateInput instanceof Date) {
      dateObject = dateInput;
    } else {
      try {
        dateObject = new Date(dateInput);
      } catch (e) {
        console.warn("Invalid date value provided to formatDate:", dateInput, e);
        return 'Invalid Date';
      }
    }
  
    if (isNaN(dateObject.getTime())) {
      console.warn("Invalid date value provided to formatDate:", dateInput);
      return 'Invalid Date';
    }
  
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(dateObject);
    } catch (err) {
      console.error("Error formatting date:", dateObject, err);
      return 'Date Format Error';
    }
  };