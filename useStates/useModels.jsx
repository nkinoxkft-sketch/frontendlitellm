import { useQuery } from '@tanstack/react-query';
import { api } from '../src/interceptor';
import { useAuth } from '../src/main';
const getModels = async () =>{
    
    const response = await api.get('/getModels');

    return response.data;
  
};
export function useModels() {

    const { isLogedIn } = useAuth()

    const { data, error, isLoading } = useQuery({

        queryKey: ['models'],

        queryFn: getModels,

        retry: false,

        staleTime: 1000 * 60 * 5,

        enabled: isLogedIn,

    });

    return { data, error, isLoading }

    //return { sub, error, isLoading, expiryDatestring, diffDays };
}