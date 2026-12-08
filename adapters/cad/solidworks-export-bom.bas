' ==============================================================================
' OpenTeamHQ — SolidWorks Mode-B BOM & Mass Packet Exporter (VBA Macro)
' Exports the active assembly's top-level/parts-only component list to CSV
' plus overall CAD mass and bounding-box dimensions into raw/cad/<asm>/specs.md
'
' Usage in SolidWorks:
'   1. Open your FRC assembly (.SLDASM).
'   2. Tools -> Macro -> New (or Edit), paste this module, save as .swp.
'   3. Update OUTPUT_ROOT below to your local OpenTeamHQ\raw\cad\ folder.
'   4. Run macro -> commits clean CAD metadata (never overwrites your .SLDASM).
' ==============================================================================
Option Explicit

Const OUTPUT_ROOT As String = "C:\OpenTeamHQ\raw\cad\"

Sub main()
    Dim swApp As SldWorks.SldWorks
    Dim swModel As SldWorks.ModelDoc2
    Dim swAssy As SldWorks.AssemblyDoc
    Dim vComps As Variant
    Dim swComp As SldWorks.Component2
    Dim swCompModel As SldWorks.ModelDoc2
    Dim fso As Object
    Dim outDir As String
    Dim asmName As String
    Dim csvFile As Object
    Dim specsFile As Object
    Dim counts As Object
    Dim masses As Object
    Dim i As Long
    Dim key As Variant
    Dim compName As String
    Dim partMassKg As Double
    Dim swMass As SldWorks.MassProperty
    Dim totalMassKg As Double
    Dim box As Variant
    Dim dxMm As Double, dyMm As Double, dzMm As Double

    Set swApp = Application.SldWorks
    Set swModel = swApp.ActiveDoc

    If swModel Is Nothing Then
        MsgBox "Open a SolidWorks Assembly (.SLDASM) first.", vbExclamation, "OpenTeamHQ"
        Exit Sub
    End If

    If swModel.GetType <> swDocASSEMBLY Then
        MsgBox "Active document must be an Assembly (.SLDASM).", vbExclamation, "OpenTeamHQ"
        Exit Sub
    End If

    Set swAssy = swModel
    asmName = CleanFileName(swModel.GetTitle)

    Set fso = CreateObject("Scripting.FileSystemObject")
    outDir = OUTPUT_ROOT & asmName & "\"
    EnsureFolder fso, OUTPUT_ROOT
    EnsureFolder fso, outDir

    Set counts = CreateObject("Scripting.Dictionary")
    Set masses = CreateObject("Scripting.Dictionary")

    vComps = swAssy.GetComponents(False) ' False = traverse all nested components
    If Not IsEmpty(vComps) Then
        For i = 0 To UBound(vComps)
            Set swComp = vComps(i)
            If Not swComp.IsSuppressed Then
                Set swCompModel = swComp.GetModelDoc2
                If Not swCompModel Is Nothing Then
                    If swCompModel.GetType = swDocPART Then
                        compName = CleanCsv(swCompModel.GetTitle)
                        If counts.Exists(compName) Then
                            counts(compName) = counts(compName) + 1
                        Else
                            counts.Add compName, 1
                            partMassKg = 0
                            On Error Resume Next
                            partMassKg = swCompModel.Extension.CreateMassProperty.Mass
                            On Error GoTo 0
                            masses.Add compName, partMassKg
                        End If
                    End If
                End If
            End If
        Next i
    End If

    ' Write bom.csv matching OpenTeamHQ universal CAD drop schema
    Set csvFile = fso.CreateTextFile(outDir & "bom.csv", True, False)
    csvFile.WriteLine "part_name,qty,unit_mass_kg,total_mass_kg,source_type,vendor_or_material,notes"
    For Each key In counts.Keys
        partMassKg = CDbl(masses(key))
        csvFile.WriteLine """" & key & """," & counts(key) & "," & Format(partMassKg, "0.0000") & "," & Format(partMassKg * counts(key), "0.0000") & ",unclassified,,exported from SolidWorks"
    Next key
    csvFile.Close

    ' Compute assembly mass + bounding box (CAD estimate only!)
    Set swMass = swModel.Extension.CreateMassProperty
    totalMassKg = 0
    If Not swMass Is Nothing Then totalMassKg = swMass.Mass

    box = swAssy.GetBox(0) ' meters: [Xmin, Ymin, Zmin, Xmax, Ymax, Zmax]
    If Not IsEmpty(box) Then
        dxMm = (box(3) - box(0)) * 1000#
        dyMm = (box(4) - box(1)) * 1000#
        dzMm = (box(5) - box(2)) * 1000#
    End If

    Set specsFile = fso.CreateTextFile(outDir & "specs.md", True, False)
    specsFile.WriteLine "# CAD Snapshot: " & asmName
    specsFile.WriteLine ""
    specsFile.WriteLine "- **Epistemic Status:** `CAD` (verify physical mass on scale before competition)"
    specsFile.WriteLine "- **Exported On:** " & Format(Now, "yyyy-mm-dd hh:nn")
    specsFile.WriteLine "- **CAD Tool:** SolidWorks"
    specsFile.WriteLine "- **Total CAD Mass:** " & Format(totalMassKg, "0.00") & " kg (" & Format(totalMassKg * 2.20462, "0.00") & " lb)"
    specsFile.WriteLine "- **Bounding Box (mm):** " & Format(dxMm, "0.0") & " x " & Format(dyMm, "0.0") & " x " & Format(dzMm, "0.0")
    specsFile.WriteLine "- **Bounding Box (in):** " & Format(dxMm / 25.4, "0.00") & " x " & Format(dyMm / 25.4, "0.00") & " x " & Format(dzMm / 25.4, "0.00")
    specsFile.WriteLine "- **Unique Parts Counted:** " & counts.Count
    specsFile.WriteLine ""
    specsFile.WriteLine "Next: Drop isometric/section PNG screenshots into `views/` and run `cad-design-review` or `bom-to-order`."
    specsFile.Close

    MsgBox "OpenTeamHQ CAD packet exported to:" & vbCrLf & outDir, vbInformation, "OpenTeamHQ"
End Sub

Private Function CleanCsv(ByVal s As String) As String
    CleanCsv = Replace(Replace(Trim(s), """", "'"), vbCrLf, " ")
End Function

Private Function CleanFileName(ByVal s As String) As String
    Dim badChars As Variant, c As Variant
    badChars = Array("\", "/", ":", "*", "?", """", "<", ">", "|", ".SLDASM", ".sldasm")
    CleanFileName = Trim(s)
    For Each c In badChars
        CleanFileName = Replace(CleanFileName, CStr(c), "")
    Next c
    CleanFileName = Replace(CleanFileName, " ", "-")
End Function

Private Sub EnsureFolder(ByVal fso As Object, ByVal folderPath As String)
    If Not fso.FolderExists(folderPath) Then
        fso.CreateFolder folderPath
    End If
End Sub
