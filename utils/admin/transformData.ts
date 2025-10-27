export const transformApiData = <T extends Record<string, any>>(rawData: T[], dateFields: string[]): T[] => {
    return rawData.map(item => {
      const transformedItem: any = { ...item };
      dateFields.forEach(field => {
        if (item[field] !== undefined && item[field] !== null) {
          try {
            transformedItem[field] = new Date(item[field]);
            if (isNaN(transformedItem[field].getTime())) {
              throw new Error('Invalid date value');
            }
          } catch (e) {
            console.warn(`Invalid date for field ${field} in item:`, item, e);
            transformedItem[field] = null;
          }
        } else if (field === 'createdAt' || field === 'updatedAt') {
          transformedItem[field] = null;
        } else {
          transformedItem[field] = null;
        }
      });
      return transformedItem;
    });
  };