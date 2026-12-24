put(48,32,["______________"]*10)
put(48,32,["........k......","....k..kak.....",".kk.kckkak.kk..","kck.kck.kbk.kck","kck.kckkkbkkkck","kcckccdkcbbkcck","kdcdcckdcabcccK","kdcccdccbabbcdK","kddcccccbaabcdK","KeddcccdbabbcK.",".KKeeddcccbcK.."])
put(50,43,["KK5DDCCBBCBBK","K44DDKKKKBKKK","K54DKKvtKAKtK","K55DCKKKCBKKK","KK5DDBBAAKKBK","KK4KKDCBAKKCK",".K5DKKKCBAABK",".KKKBDADADAKK","..KDKKKKKKKKK","..KKCDADADAK.","...KKDCBBCK..","..cdKKKKKKdbc","....dbcbbcd.."])
put(66,70,["....K4334K.","....K32234K","....Kbc234K","....K4bc34K","....K34bcK.","...K4213K..","...K3214K..","..K42145K..","..K3214K...",".cK324K....",".cK34K.....",".bK4K......",".cKK......."])
put(55,84,["kkkkkkk","kkkkkkkk","kKdcdKk","kKcabKk","kKdcdKk",".kKKKk."])
put(59,69,["..KKKKKKKK.",".KB122355K.","cK2111234KK","bK35551123K","bK21355555K","cK32123355K","cK55321235K",".KK555323K.","...KKKKKK.."])
put(56,77,["..KKKKKKK..",".K5532211K.","K54221115Kc","K32215553Kc","K55555123Kb","K5532123KKc","K321235KK..",".K4555KK...","..KKKKK...."])

for y in range(65,69):
    for x in range(60,78):
        k=L.get(p[x,y][:3]) if p[x,y][3] else None
        if k in('X','Y'):p[x,y]=C['d']+(255,)
        if x>74 and k in('2','C','D'):p[x,y]=C['c']+(255,)