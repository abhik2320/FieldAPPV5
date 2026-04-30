import { Doctor, DoctorApiResponse, DoctorApiWrapper, DoctorApiDetail, Specialist, Qualification } from '../types';

const DOCTOR_SUMMARY_URL = '/api/proxy/doctor-summary';
const SPECIALIST_LIST_URL = '/api/proxy/specialist-list';
const QUALIFICATION_LIST_URL = '/api/proxy/qualification-list';
const CATEGORY_LIST_URL = '/api/proxy/doctor-category-list';
const STATE_LIST_URL = '/api/proxy/state-list';
const CITY_LIST_URL = '/api/proxy/city-list';
const HQ_LIST_URL = '/api/proxy/headquarter-list';
const TERRITORY_LIST_URL = '/api/proxy/territory-list';
const AREA_LIST_URL = '/api/proxy/area-list';
const PRODUCT_LIST_URL = '/api/proxy/product-list';
const SAVE_DOCTOR_URL = '/api/proxy/save-doctor';

export async function saveDoctor(doctorData: any): Promise<any> {
  try {
    const response = await fetch(SAVE_DOCTOR_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(doctorData),
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error in saveDoctor:', error);
    throw error;
  }
}

export async function getProductList(userId: number): Promise<{ProductID: number, ProductName: string}[]> {
  try {
    const response = await fetch(PRODUCT_LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: userId }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result: DoctorApiResponse = await response.json();

    if (result.result && result.data) {
      let data;
      try {
        data = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
      } catch (e) {
        data = result.data;
      }
      if (Array.isArray(data)) {
        return data.map((p: any) => ({
          ProductID: p.ProductID || p.Id || p.id,
          ProductName: p.ProductName || p.Name || p.name || `Product ${p.ProductID}`
        }));
      }
    }
    return [];
  } catch (error) {
    console.error('Error fetching product list:', error);
    throw error;
  }
}

export async function getAreaList(territoryId: any, userId?: any): Promise<{AreaId: number, Areaname: string}[]> {
  try {
    const tid = (typeof territoryId === 'string' && /^\d+$/.test(territoryId)) ? parseInt(territoryId) : territoryId;
    
    console.log(`[doctorService] Calling Area List API for tid: ${tid}`);
    
    const response = await fetch(AREA_LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ Territoryid: tid }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[doctorService] Area API 500 details: ${errorText}`);
      throw new Error(`Server responded with ${response.status}: ${errorText.substring(0, 100)}`);
    }

    const result: DoctorApiResponse = await response.json();
    console.log(`[doctorService] Area List API Raw Response Result:`, result.result);
    
    if (result.result && result.data) {
      let rawData;
      try {
        rawData = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
        if (Array.isArray(rawData) && rawData.length > 0) {
          console.log(`[doctorService] Area Sample Keys:`, Object.keys(rawData[0]));
        }
      } catch (e) {
        console.error("[doctorService] Error parsing result.data:", e);
        rawData = result.data;
      }
      
      if (Array.isArray(rawData)) {
        const mapped = rawData.map((a: any, index: number) => {
          // Add Areaid (lowercase 'i') to the lookup
          const aIdRaw = a.AreaId ?? a.Id ?? a.AreanameId ?? a.Area_Id ?? a.id ?? a.Areaid ?? a.Areanameid ?? a.AId;
          const aId = (aIdRaw != null) ? aIdRaw : (index + 1);
          const aName = a.AreaName || a.Areaname || a.Areaname_Name || a.Area_Name || a.Area || a.Area_Description || a.Area_name || a.Name || a.Areaname_Description || a.Areaname_Details;
          
          return {
            AreaId: isNaN(Number(aId)) ? aId : Number(aId),
            Areaname: aName || (a.Id || a.AreaId ? `Area ${a.Id || a.AreaId}` : `ID ${aId}`)
          };
        });
        console.log(`[doctorService] Final mapped areas:`, mapped.length, mapped.slice(0, 2));
        return mapped;
      }
    }
    return [];
  } catch (error) {
    console.error('[doctorService] Error in getAreaList:', error);
    return [];
  }
}

export async function getTerritoryList(hqId: any, userId?: any): Promise<{TerritoryId: number, TerritoryName: string}[]> {
  try {
    const hid = (typeof hqId === 'string' && /^\d+$/.test(hqId)) ? parseInt(hqId) : hqId;
    
    console.log(`[doctorService] Calling Territory List API for hqId: ${hid}`);
    
    const response = await fetch(TERRITORY_LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ Headquarterid: hid }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[doctorService] Territory API 500 details: ${errorText}`);
      throw new Error(`Server responded with ${response.status}: ${errorText.substring(0, 100)}`);
    }

    const result: DoctorApiResponse = await response.json();
    console.log(`[doctorService] Territory API Response Result:`, result.result);
    
    if (result.result && result.data) {
      let rawData;
      try {
        rawData = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
        if (Array.isArray(rawData) && rawData.length > 0) {
          console.log(`[doctorService] Territory Sample Keys:`, Object.keys(rawData[0]));
        }
      } catch (e) {
        console.error("[doctorService] Error parsing territory data:", e);
        rawData = result.data;
      }
      
      if (Array.isArray(rawData)) {
        const mapped = rawData.map((t: any, index: number) => {
          // Add Territoryid (lowercase 'i') as per user sample
          const tIdRaw = t.TerritoryId ?? t.Id ?? t.Territory_Id ?? t.TerrId ?? t.TerritoryID ?? t.Territory_ID ?? t.id ?? t.Territoryid ?? t.Terr_Id ?? t.Ter_Id ?? t.TId;
          const tId = (tIdRaw != null) ? tIdRaw : (index + 1);
          const tName = t.TerritoryName || t.TerrName || t.Territory_Name || t.Area_Name || t.Areaname || t.Territory || t.Territoryname || t.Territory_Description || t.TerritoryDisplayName || t.Territory_details || t.Ter_Name || t.Terr_Name || t.Name || t.name || t.TerritoryDesc || t.Territory_Desc || t.Terr_Desc || t.Terr_Details || t.Ter_Details || t.Terr_Details;
          
          return {
            TerritoryId: isNaN(Number(tId)) ? tId : Number(tId),
            TerritoryName: tName || (t.Id || t.TerritoryId || t.TerrId ? `Territory ${t.Id || t.TerritoryId || t.TerrId}` : `ID ${tId}`)
          };
        });
        console.log(`[doctorService] Final mapped territories:`, mapped.length, mapped.slice(0, 2));
        return mapped;
      }
    }
    return [];
  } catch (error) {
    console.error('[doctorService] Error in getTerritoryList:', error);
    return [];
  }
}

export async function getHeadquarterList(stateId: number): Promise<{HeadquarterId: number, HeadquarterName: string}[]> {
  try {
    const response = await fetch(HQ_LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ Id: stateId }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result: DoctorApiResponse = await response.json();
    if (result.result && result.data) {
      let rawData;
      try {
        rawData = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
      } catch (e) {
        console.error("Error parsing result.data:", e);
        rawData = result.data;
      }
      
      if (Array.isArray(rawData)) {
        const mapped = rawData.map((h: any, index: number) => {
          const hIdRaw = h.HeadquarterId ?? h.Headquarterid ?? h.HQID ?? h.HqId ?? h.Id ?? h.Headquarter_Id ?? h.Headquatrerid ?? h.hqid;
          const hId = (hIdRaw != null) ? hIdRaw : (index + 1);
          const hName = h.HeadquarterName || h.Headquartername || h.HQName || h.HQ_Name || h.HeadQuarterName || h.Headquarter || h.HQ || h.HqName || h.Name || h.Headquarter_Name;
          
          return {
            HeadquarterId: isNaN(Number(hId)) ? hId : Number(hId),
            HeadquarterName: hName || (hId ? `HQ ${hId}` : `ID ${hId}`)
          };
        });
        return mapped;
      }
      return [];
    }
    return [];
  } catch (error) {
    console.error('Error fetching headquarter list:', error);
    throw error;
  }
}

export async function getCityList(stateId: number): Promise<{CityID: number, City: string}[]> {
  try {
    const response = await fetch(CITY_LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ Id: stateId }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result: DoctorApiResponse = await response.json();

    if (result.result && result.data) {
      let data;
      try {
        data = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
      } catch (e) {
        data = result.data;
      }
      if (Array.isArray(data)) {
        return data.map((c: any, index: number) => {
          const cIdRaw = c.CityID ?? c.CityId ?? c.Cityid ?? c.Id ?? c.id ?? c.City_Id;
          const cId = (cIdRaw != null) ? cIdRaw : (index + 1);
          const cName = c.City || c.CityName || c.Cityname || c.Name || c.City_Name;
          
          return {
            CityID: isNaN(Number(cId)) ? cId : Number(cId),
            City: cName || (cId ? `City ${cId}` : `ID ${cId}`)
          };
        });
      }
    }
    return [];
  } catch (error) {
    console.error('Error fetching city list:', error);
    throw error;
  }
}

export async function getStateList(userId: number): Promise<{Id: number, StateName: string}[]> {
  try {
    const response = await fetch(STATE_LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: userId }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result: DoctorApiResponse = await response.json();

    if (result.result && result.data) {
      let data;
      try {
        data = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
      } catch (e) {
        data = result.data;
      }
      if (Array.isArray(data)) {
        return data.map((s: any, index: number) => {
          const sIdRaw = s.StateId ?? s.StateID ?? s.Stateid ?? s.Id ?? s.id ?? s.State_ID ?? s.State_Id;
          const sId = (sIdRaw != null) ? sIdRaw : (index + 1);
          const sName = s.StateName || s.Statename || s.State || s.Name || s.State_Name || s.Statename_Name;
          
          return {
            Id: isNaN(Number(sId)) ? sId : Number(sId),
            StateName: sName || (sId ? `State ${sId}` : `ID ${sId}`)
          };
        });
      }
    }
    return [];
  } catch (error) {
    console.error('Error fetching state list:', error);
    throw error;
  }
}

export async function getDoctorCategoryList(userId: number): Promise<{Id: number, Category: string}[]> {
  try {
    const response = await fetch(CATEGORY_LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: userId }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result: DoctorApiResponse = await response.json();

    if (result.result && result.data) {
      let data;
      try {
        data = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
      } catch (e) {
        data = result.data;
      }
      if (Array.isArray(data)) {
        return data.map((c: any) => ({
          Id: c.DoctorCatogoryId || c.Id || c.id,
          Category: c.Category || c.Name || c.name || `Category ${c.Id}`
        }));
      }
    }
    return [];
  } catch (error) {
    console.error('Error fetching doctor category list:', error);
    throw error;
  }
}

export async function getQualificationList(userId: number): Promise<Qualification[]> {
  try {
    const response = await fetch(QUALIFICATION_LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: userId }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result: DoctorApiResponse = await response.json();

    if (result.result && result.data) {
      let data;
      try {
        data = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
      } catch (e) {
        data = result.data;
      }
      if (Array.isArray(data)) {
        return data.map((q: any) => ({
          Id: q.QualificationId || q.Id || q.id,
          Description: q.Description || q.Qualification || q.Name || q.name || `Qual ${q.Id}`
        }));
      }
    }
    return [];
  } catch (error) {
    console.error('Error fetching qualification list:', error);
    throw error;
  }
}

export async function getSpecialistList(userId: number): Promise<Specialist[]> {
  try {
    const response = await fetch(SPECIALIST_LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: userId }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result: DoctorApiResponse = await response.json();

    if (result.result && result.data) {
      let data;
      try {
        data = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
      } catch (e) {
        data = result.data;
      }
      if (Array.isArray(data)) {
        return data.map((s: any) => ({
          Id: s.SpecialistId || s.Id || s.id,
          Description: s.Description || s.Specialist || s.Name || s.name || `Spec ${s.Id}`
        }));
      }
    }
    return [];
  } catch (error) {
    console.error('Error fetching specialist list:', error);
    throw error;
  }
}

export async function getDoctorSummary(userId: number): Promise<Doctor[]> {
  try {
    const response = await fetch(DOCTOR_SUMMARY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: userId }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const result: DoctorApiResponse = await response.json();

    if (result.result && result.data) {
      // First level parse: string to array of wrappers
      const wrappers: DoctorApiWrapper[] = JSON.parse(result.data);
      if (wrappers.length > 0) {
        // Second level parse: nested string to array of doctors
        const doctorsData: DoctorApiDetail[] = JSON.parse(wrappers[0].DtlDoctorDetail);
        
        // Map API format to app format
        return doctorsData.map(d => ({
          id: d.Id.toString(),
          name: d.DoctorName,
          specialist: (d as any).SpecialistId?.toString() || d.SpecialistIds?.toString() || '',
          qualification: (d as any).QualificationId?.toString() || ((d.QualificationIds && d.QualificationIds.length > 0) ? d.QualificationIds[0].QualificationId.toString() : ''),
          category: d.DoctorCatogoryId?.toString() || '',
          headquarter: (d as any).HeadquarterName || (d as any).HeadQuarterName || (d as any).Headquarter || (d as any).HeadQuarter || (d as any).HQName || (d as any).HqName || (d as any).HQ || (d as any).Headquarter_Name || d.HeadQuarterId?.toString() || '',
          territory: (d as any).TerritoryName || (d as any).TerrName || (d as any).Territory_Name || (d as any).Territory || (d as any).Territoryname || (d as any).Territory_Description || (d as any).TerritoryDisplayName || (d as any).Territory_details || (d as any).Ter_Name || (d as any).Terr_Name || (d as any).Name || (d as any).name || (d as any).TerritoryDesc || (d as any).Territory_Desc || d.TerritoryId?.toString() || '',
          area: d.Areaname || (d as any).AreaName || (d as any).Area || (d as any).Area_Name || (d as any).Area_Description || (d as any).Area_name || (d as any).Areaname_Name || '',
          mobile: d.MobileNumber?.toString() || '',
          email: d.EmailId || '',
          status: (d.ApprovalStaus as any) || 'Pending',
          address1: d.AddressLine1 || '',
          address2: d.AddressLine2 || '',
          address3: '',
          state: (d as any).StateName || (d as any).State_Name || (d as any).State || d.StateId?.toString() || '',
          city: (d as any).City || (d as any).CityName || (d as any).City_Name || d.CityId?.toString() || '',
          pincode: d.Pincode?.toString() || '',
          // Explicit ID fields for mapping
          TerritoryId: d.TerritoryId?.toString() || '',
          HeadquarterId: d.HeadQuarterId?.toString() || '',
          CityId: d.CityId?.toString() || '',
          StateId: d.StateId?.toString() || '',
          AreaId: d.AreaId?.toString() || '',
          SpecialistId: (d as any).SpecialistId?.toString() || d.SpecialistIds?.toString() || '',
          QualificationId: (d as any).QualificationId?.toString() || ((d.QualificationIds && d.QualificationIds.length > 0) ? d.QualificationIds[0].QualificationId.toString() : ''),
          DoctorCatogoryId: d.DoctorCatogoryId?.toString() || '',
          products: (d.DoctorProductDetail || []).map(p => p.ProductId.toString())
        }));
      }
    }
    return [];
  } catch (error) {
    console.error('Error fetching doctor summary:', error);
    throw error;
  }
}
